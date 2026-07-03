import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../models/User";
import { AppError } from "../utils/AppError";

export const authorize =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, "You do not have permission for this action", "FORBIDDEN"));
    }
    next();
  };
