import { User } from "../models/user.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import { apiError } from "../utils/api-error.js";
import {
  emailVerificationMailGenTempelate,
  sendEmail,
  passwordResetMailGenTempelate,
} from "../utils/mail.js";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import crypto from "crypto";

const generateAccessAndRefreshTokens = async (userId) => {
  try {
    //since only one try catch that's why we aren't using async handler , but we can.
    const user = await User.findById(userId); //can't use user._id becausd , it is the same variable that is being created
    const accessToken = user.generateAccessToken();

    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken; //access tokens are never stored in the database.
    await user.save({ validateBeforeSave: false }); //refresh Token being saved into the database.

    return { accessToken, refreshToken };
  } catch (error) {
    console.log(error);
    throw new apiError(
      500,
      "something went wrong while generating access token ",
      [],
    );
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { email, username, password, role } = req.body;

  const checkExisitingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (checkExisitingUser) {
    throw new apiError(
      409,
      "User with this username or email already exists !",
      [],
    );
  }

  const user = await User.create({
    username,
    email,
    password,
    isEmailVerified: false, //all the functionality i.e the methods that we have written in the userSchema are available in this user , not the mongoose model.
  });

  const {
    unhashedToken: verificationToken,
    hashedToken: hashedVerificationToken,
    tokenExpiry: verificationTokenExpiry,
  } = user.generateTemperoryToken();

  user.emailVerificationToken = hashedVerificationToken;
  user.emailVerificationExpiry = verificationTokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailgenTempelate: emailVerificationMailGenTempelate(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/auth/verify-email/${verificationToken}`,
    ),

    //for verification url , we are setting a router naming users , it is not still made
    //similarily we need to create a controller that takes this unhashed token , process it , compare's it with the hashed token .
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken  -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  ); //creating a constant and storing only basic info such as username , email etc in it.

  if (!createdUser) {
    throw new apiError(500, "Something gone wrong while registering User");
  } //if user doesn't exist at this point , then throw an api error.

  return res
    .status(201)
    .json(
      new ApiResponse(
        200,
        { user: createdUser },
        "User created successfully and verfication email has been sent on your email . ",
      ),
    );
});

const login = asyncHandler(async (req, res) => {
  const { email, password, username } = req.body;

  if (!email) {
    throw new apiError(400, "email is required !");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new apiError(400, "User does not exist !");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new apiError(400, "Invalid Credentials !");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id,
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken  -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
  );

  if (!loggedInUser) {
    throw new apiError(500, "Something went wrong while logging User in !");
  }

  res
    .status(200)
    .cookie("accessToken", accessToken, options)

    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in Successfully ",
      ),
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: "",
      },
    },
    { new: true },
  );
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  return res
    .status(200)
    .clearCookie("refreshToken", options)
    .clearCookie("accessToken", options)
    .json(new ApiResponse(200, {}, "logged out successfully "));
});

//can't use req.user since it is not a secure route , meaning that no middleware is used in the route to create a "user" and send it back in the "req"

//the core logic is to hash the unhashed token and look user using that.

//since get Current User , will be secured , so it will  first pass with auth middleware , so it will have a req.user

const getCurrentUser = asyncHandler(async (req, res) => {
  const user = req.user;
  if (!user) {
    throw new apiError(401, "User not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { user }, "User fetched Successfully !"));
});
const verifyEmail = asyncHandler(async (req, res) => {
  //problem is ki how to get access of the hashed token ,
  //the server is getting unhashed token from the url , so it must be grabbed from url

  const { verificationToken } = req.params;

  if (!verificationToken) {
    throw new apiError(400, "verification token is missing !");
  }

  const hashedVerificationToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedVerificationToken,
  });

  if (!user) {
    throw new apiError(400, "User not found !");
  }

  //now i have to write  a condition that it should only  be possible when the link is not still verified;

  const isTokenExpired = user.emailVerificationExpiry.getTime() < Date.now();

  if (isTokenExpired) {
    throw new apiError(400, "Invalid or expired token !");
  }

  await User.findByIdAndUpdate(user._id, {
    $set: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpiry: null,
    },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Email address verified successfully !"));
});

// logical flaw in it , verify.jwt() returns token expiry error , so you can't verify and decode an access token once it is expired .

//moreover browser may also detect and delete access Token ;so the point is to completely neglect the access token and do only with  "refresh tokens" ; you don't need to prevent anyone from accessing the refresh-token ; if even a client with valid accesstokens access it , they only get a new access token that's it,  a little sooner .

const newAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  if (!incomingRefreshToken) {
    throw new apiError(400, "refresh token missing");
  }

  try {
    jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (error) {
    throw new apiError(401, "Invalid token or token has expired");
  }

  const user = await User.findOne({ refreshToken: incomingRefreshToken });

  if (!user) {
    throw new apiError(400, "Invalid token");
  }

  const accessToken = user.generateAccessToken();

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .json(
      new ApiResponse(
        200,
        { accessToken },
        "New access token generated succesfully !",
      ),
    );
});

/*changePassword is a secured. */

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new apiError(400, "Both passwords are requried");
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new apiError(404, "User not found !");
  }

  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new apiError(401, "Invalid Credentials");
  }

  if (oldPassword === newPassword) {
    throw new apiError(400, "New password and Old password can't be same !");
  }

  user.password = newPassword;
  user.refreshToken = null;

  await user.save();

  //we have to set refreshToken as null , because after changing the password , anybody with the old credentials can  be logged in for days.

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfuly ! "));
});

/* when user hit /forgot-password the server reads the request , verifies that  if user exists in the db ; then sends a reset-token in the email and stores the hash of it in the db.  */

const forgotPasswordRequest = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new apiError(400, "Email is required !");
  }

  const user = await User.findOne({ email: email });

  const genericResponse = new ApiResponse(
    200,
    {},
    "If user exists then an email has been sent .",
  );

  if (!user) {
    return res.status(200).json(genericResponse);
    console.log("User not found");
  }

  const {
    unhashedToken: resetToken,
    hashedToken: hashedResetToken,
    tokenExpiry: resetTokenExpiry,
  } = user.generateTemperoryToken();

  user.forgotPasswordToken = hashedResetToken;
  user.forgotPasswordExpiry = resetTokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Reset Password request ",
    mailgenTempelate: passwordResetMailGenTempelate(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/auth/reset-password/${resetToken}`,
    ),
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Forgot password Reset email sent successfully ",
      ),
    );
});

//Since you don't want an attacker to tell that which emails are registered or not , which will also leak privacy in dating , finanance websites, you will send a generic response , instead of "user not found"

const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken } = req.params;
  if (!resetToken) {
    throw new apiError(400, "Invalid token or token not found");
  }

  const { newPassword } = req.body;
  if (!newPassword) {
    throw new apiError(400, "New password is required !");
  }

  const hashedResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const user = await User.findOne({ forgotPasswordToken: hashedResetToken }); //this code itself validates that user exists , so no need of additonal verification

  if (!user) {
    throw new apiError(400, "Invalid or expired Token ");
  }

  const isTokenExpired = user.forgotPasswordExpiry.getTime() < Date.now(); //comparing two numbers , if user.forgot... is a larger number than Date.now(), that means it isn't expired yet.

  if (isTokenExpired) {
    throw new apiError(400, "Invalid or Expired token");
  }

  user.password = newPassword;
  user.forgotPasswordToken = null;
  user.forgotPasswordExpiry = null;
  user.refreshToken = null; //force re-login everywhere
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully! "));
});

/*resend email verification is actually a secure route */

const resendEmailVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if(!user){
    throw new apiError(400 , "User not found")
  }

  const {
    unhashedToken: verificationToken,
    hashedToken: hashedVerificationToken,
    tokenExpiry: verificationTokenExpiry,
  } = user.generateTemperoryToken();

  user.emailVerificationToken = hashedVerificationToken;
  user.emailVerificationExpiry = verificationTokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailgenTempelate: emailVerificationMailGenTempelate(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/auth/resend-verification-email/${verificationToken}`,
    ),
  });

  return res.status(200).json(new ApiResponse(200,{} , "Email verification mail resent successfully !"))
});


export {
  registerUser,
  login,
  logoutUser,
  verifyEmail,
  newAccessToken,
  getCurrentUser,
  changePassword,
  forgotPasswordRequest,
  resetPassword,
  resendEmailVerification,
};
