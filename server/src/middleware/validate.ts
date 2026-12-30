import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";
import { AppError } from "../utils/AppError.js";

export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Please check your input and try again.",
          fieldErrors
        )
      );
      return;
    }
    req.body = result.data;
    next();
  };
}
