import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { ApiErrorPayload } from "../utils/apiResponse";

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = 500;
  let message = "Internal server error";
  let code = "INTERNAL_ERROR";
  let errors: unknown;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code;
    errors = err.details;
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = err.message;
    code = "UPLOAD_ERROR";
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    code = "VALIDATION_ERROR";
    errors = err.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Database validation failed";
    code = "MONGOOSE_VALIDATION_ERROR";
    errors = Object.values(err.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    code = "INVALID_ID";
  } else if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    statusCode = 409;
    message = "Duplicate field value exists";
    code = "DUPLICATE_KEY";
  } else if (err instanceof Error) {
    if (err.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Invalid authentication token";
      code = "INVALID_TOKEN";
    } else if (err.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Authentication token expired";
      code = "TOKEN_EXPIRED";
    } else {
      message = env.NODE_ENV === "development" ? err.message : message;
    }
  }

  const payload: ApiErrorPayload = {
    success: false,
    message,
    code,
  };

  if (errors !== undefined) {
    payload.errors = errors;
  }

  if (env.NODE_ENV === "development" && err instanceof Error && err.stack) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
};
