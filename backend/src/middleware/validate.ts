import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError";

export const validate =
  (schema: ZodType) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });
    if (!result.success) return next(new AppError(422, "Validation failed", "VALIDATION_ERROR", result.error.flatten()));
    const value = result.data as { body?: unknown; params?: unknown; query?: unknown };
    if (value.body) req.body = value.body;
    if (value.params) req.params = value.params as Request["params"];
    if (value.query) Object.assign(req.query, value.query);
    next();
  };
