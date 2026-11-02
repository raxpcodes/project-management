import { Router } from "express";
import {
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
} from "../controllers/auth.controller.js";
import {
  userLoginValidate,
  userRegisterValidate,
} from "../validators/index.js";
import { validate } from "../middleware/validator.middleware.js";
import { verifyJwt } from "../middleware/auth.middleware.js";

const router = Router();

router.route("/register").post(userRegisterValidate(), validate, registerUser);
//post is used here because client is actually sending/submitting some data ie. username , pass etc .

//equivalently  router.post("/register" , registerUser) could also be used , .route() is used because it makes using multiple methods easier.

router.route("/login").post(userLoginValidate(), validate, login);

/*this is acutally a secure route ,meaning that only people having an valid accessToken can go through it .anyone else get rejected before the controller runs .*/

router.route("/logout").post(verifyJwt, logoutUser);

/* Verify this once because it is purely self written , also check it's controller. */

/* Get current user is a secure route  */
router.route("/current-user").get(verifyJwt, getCurrentUser);

router.route("/verify-email/:verificationToken").get(verifyEmail);

router.route("/refresh-token").post(newAccessToken);


/* change password is a secure route*/

router.route("/change-password").post(verifyJwt, validate, changePassword);

router.route("/forgot-password").post(forgotPasswordRequest)


router.route("/reset-password/:resetToken").post(resetPassword)

/*resend email verification is a secure route */

router.route("/resend-email-verification").post(verifyJwt , resendEmailVerification)

export default router;
