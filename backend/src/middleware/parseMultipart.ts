import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export function parseListingMultipart(req: Request, _res: Response, next: NextFunction) {
  try {
    for (const field of ["location", "amenities", "houseRules", "removeImages"]) {
      if (typeof req.body[field] === "string") req.body[field] = JSON.parse(req.body[field]);
    }
    next();
  } catch {
    next(new AppError(422, "Invalid JSON in multipart listing fields", "INVALID_MULTIPART"));
  }
}
