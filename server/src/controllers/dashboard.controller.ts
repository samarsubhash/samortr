import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import { getDashboardData } from "../services/dashboard.service.js";

export async function getDashboardController(
  req: AuthenticatedRequest,
  res: Response
) {
  const data = await getDashboardData(req.userId!);
  res.status(200).json({
    success: true,
    data,
  });
}
