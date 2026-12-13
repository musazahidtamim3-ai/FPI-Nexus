import { NextFunction, Request, Response } from "express";
import { UserRole } from "../models/common";
import { ForbiddenError, UnauthorizedError } from "../utils/AppError";

export const authorize =
  (...allowedRoles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError("Authentication required");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError(
        "You do not have permission to access this resource"
      );
    }

    next();
  };
