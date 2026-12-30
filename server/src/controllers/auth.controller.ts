import type { Request, Response } from "express";
import { env } from "../config/env.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  signAuthToken,
  updateUserPreferences,
} from "../services/auth.service.js";
import {
  AUTH_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  generateCsrfToken,
} from "../utils/csrf.js";

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function setSessionCookies(res: Response, userId: string) {
  const token = signAuthToken(userId);
  const csrfToken = generateCsrfToken();

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    maxAge: COOKIE_MAX_AGE_MS,
    path: "/",
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    maxAge: COOKIE_MAX_AGE_MS,
    path: "/",
  });
}

export async function registerController(req: Request, res: Response) {
  const user = await registerUser(req.body);
  setSessionCookies(res, user._id.toString());

  res.status(201).json({
    success: true,
    data: { user: user.toJSON() },
    message: "Account created successfully.",
  });
}

export async function loginController(req: Request, res: Response) {
  const user = await loginUser(req.body);
  setSessionCookies(res, user._id.toString());

  res.status(200).json({
    success: true,
    data: { user: user.toJSON() },
    message: "Signed in successfully.",
  });
}

export async function logoutController(_req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME, { path: "/" });
  res.clearCookie(CSRF_COOKIE_NAME, { path: "/" });

  res.status(200).json({
    success: true,
    data: null,
    message: "Signed out successfully.",
  });
}

export async function meController(req: AuthenticatedRequest, res: Response) {
  const user = await getCurrentUser(req.userId!);
  if (!req.cookies?.[CSRF_COOKIE_NAME]) {
    res.cookie(CSRF_COOKIE_NAME, generateCsrfToken(), {
      httpOnly: false,
      secure: env.COOKIE_SECURE,
      sameSite: env.COOKIE_SAME_SITE,
      maxAge: COOKIE_MAX_AGE_MS,
      path: "/",
    });
  }

  res.status(200).json({
    success: true,
    data: { user: user.toJSON() },
  });
}

export async function updatePreferencesController(
  req: AuthenticatedRequest,
  res: Response
) {
  const user = await updateUserPreferences(req.userId!, req.body);

  res.status(200).json({
    success: true,
    data: { user: user.toJSON() },
  });
}
