import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import { searchPages } from "../services/search.service.js";

export async function searchController(
  req: AuthenticatedRequest,
  res: Response
) {
  const q = typeof req.query.q === "string" ? req.query.q : "";
  const results = await searchPages(req.userId!, q);

  res.status(200).json({
    success: true,
    data: { results },
  });
}
