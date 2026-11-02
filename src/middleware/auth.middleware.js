import { User } from "../models/user.models.js";
import { apiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

export const verifyJwt = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer " , "")

  if (!token) {
    throw new apiError(401, "Unauthorized request");
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decoded._id).select(
      "-password -refreshToken -emailVerificationToken  -emailVerificationExpiry -forgotPasswordToken -forgotPasswordExpiry",
    );

    if (!user) {
      throw new apiError(401, "Invalid token");
    }

    req.user = user;

    next();
  } catch (error) {
    console.log(error);
    throw new apiError(400, "Invalid token ");
  }
});
