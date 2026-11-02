//This middleware is to process the errors in the validation

import { validationResult } from "express-validator";
import { apiError } from "../utils/api-error.js";

export const validate = (req, res, next) => {
  //the next is a flag that the process has been taken out

  const errors = validationResult(req); //errors is an object .

  if (errors.isEmpty()) {
    return next();
  }

  const extractedErrors = [];
  errors.array().forEach((err) =>
    extractedErrors.push({
      [err.path]: err.msg,
    }),
  );

  throw new apiError(422, "Some error occured in validation", extractedErrors);

  
};
