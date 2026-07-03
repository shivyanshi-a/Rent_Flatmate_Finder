import type { ErrorRequestHandler, RequestHandler } from "express";
import { MulterError } from "multer";
import { AppError } from "../utils/AppError";
import { logger } from "../utils/logger";

export const notFound: RequestHandler = (req, _res, next) =>
  next(new AppError(404, `Route ${req.method} ${req.path} not found`, "NOT_FOUND"));

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  let normalized = error;
  if (error instanceof MulterError) normalized = new AppError(422, error.message, "UPLOAD_ERROR");
  if (error?.code === 11000) normalized = new AppError(409, "A record with that value already exists", "DUPLICATE");
  if (error?.name === "CastError") normalized = new AppError(404, "Resource not found", "NOT_FOUND");
  const appError = normalized instanceof AppError ? normalized : new AppError(500, "An unexpected error occurred", "INTERNAL_ERROR");
  if (appError.statusCode >= 500) logger.error({ err: error, path: req.path }, "Request failed");
  res.status(appError.statusCode).json({
    success: false,
    error: { code: appError.code, message: appError.message, details: appError.details }
  });
};
