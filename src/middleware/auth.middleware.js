import { User } from "../models/user.models.js";
import { apiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import { ProjectMember } from "../models/projectMembers.models.js";
import mongoose from "mongoose";

export const verifyJwt = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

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

export const validateProjectPermission = (roles = []) => {
  //in role array , you'd pass the role that is allowed to access the controller and you'd match that with you'r own user's role .
  return asyncHandler(async (req, res, next) => {
    const { projectId } = req.params;

    if (!projectId) {
      throw new apiError(400, "project id is missing");
    }

    const project = await ProjectMember.findOne({
      user: new mongoose.Types.ObjectId(req.user._id),
      project: new mongoose.Types.ObjectId(projectId),
    });

    if (!project) {
      throw new apiError(404, "Member not found");
    }

    const givenRole = project.role;

    if (!roles.includes(givenRole)) {
      throw new apiError(403, "You are not allowed to perform this action");
    }

    next();
  });
};

