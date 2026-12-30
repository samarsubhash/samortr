import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import {
  AUTH_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  safeEqual,
} from "../utils/csrf.js";

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

interface JwtPayload {
  sub: string;
}

function getJwtSecret(): string {
  if (!env.JWT_SECRET) {
    throw new AppError(
      500,
      "SERVER_CONFIG_ERROR",
      "JWT_SECRET is not configured on the server."
    );
  }
  return env.JWT_SECRET;
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token || typeof token !== "string") {
    next(new AppError(401, "UNAUTHORIZED", "Authentication required."));
    return;
  }

  try {
    const payload = jwt.verify(token, getJwtSecret()) as JwtPayload;
    if (!payload.sub) {
      next(new AppError(401, "UNAUTHORIZED", "Invalid authentication token."));
      return;
    }
    req.userId = payload.sub;
    next();
  } catch {
    next(new AppError(401, "UNAUTHORIZED", "Session expired. Please sign in again."));
  }
}

export function verifyCsrf(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);

  if (
    !cookieToken ||
    !headerToken ||
    typeof cookieToken !== "string" ||
    !safeEqual(cookieToken, headerToken)
  ) {
    next(
      new AppError(
        403,
        "CSRF_INVALID",
        "Security token missing or invalid. Please refresh and try again."
      )
    );
    return;
  }

  next();
}
