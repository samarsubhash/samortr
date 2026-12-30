import { Router } from "express";
import {
  loginController,
  logoutController,
  meController,
  registerController,
  updatePreferencesController,
} from "../controllers/auth.controller.js";
import { requireAuth, verifyCsrf } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  loginSchema,
  registerSchema,
  updatePreferencesSchema,
} from "../validators/auth.validator.js";

const router = Router();

router.post(
  "/register",
  authRateLimiter,
  validateBody(registerSchema),
  asyncHandler(registerController)
);

router.post(
  "/login",
  authRateLimiter,
  validateBody(loginSchema),
  asyncHandler(loginController)
);

router.post("/logout", asyncHandler(logoutController));

router.get("/me", requireAuth, asyncHandler(meController));

router.patch(
  "/preferences",
  requireAuth,
  verifyCsrf,
  validateBody(updatePreferencesSchema),
  asyncHandler(updatePreferencesController)
);

export default router;
