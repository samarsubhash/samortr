import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import {
  createPage,
  duplicatePage,
  getPageById,
  listPages,
  movePage,
  permanentlyDeletePage,
  restorePage,
  toggleFavorite,
  trashPage,
  updatePage,
} from "../services/page.service.js";

export async function listPagesController(
  req: AuthenticatedRequest,
  res: Response
) {
  const trashed = req.query.trashed === "true";
  const favorite = req.query.favorite === "true";
  const pages = await listPages(req.userId!, { trashed, favorite });

  res.status(200).json({
    success: true,
    data: { pages },
  });
}

export async function getPageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const page = await getPageById(req.userId!, String(req.params.id));
  res.status(200).json({
    success: true,
    data: { page },
  });
}

export async function createPageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const page = await createPage(req.userId!, req.body);
  res.status(201).json({
    success: true,
    data: { page },
  });
}

export async function updatePageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const page = await updatePage(req.userId!, String(req.params.id), req.body);
  res.status(200).json({
    success: true,
    data: { page },
  });
}

export async function toggleFavoriteController(
  req: AuthenticatedRequest,
  res: Response
) {
  const page = await toggleFavorite(req.userId!, String(req.params.id));
  res.status(200).json({
    success: true,
    data: { page },
  });
}

export async function movePageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const page = await movePage(req.userId!, String(req.params.id), req.body.parentId);
  res.status(200).json({
    success: true,
    data: { page },
  });
}

export async function duplicatePageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const page = await duplicatePage(req.userId!, String(req.params.id));
  res.status(201).json({
    success: true,
    data: { page },
  });
}

export async function trashPageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const result = await trashPage(req.userId!, String(req.params.id));
  res.status(200).json({
    success: true,
    data: result,
    message: "Page moved to trash.",
  });
}

export async function restorePageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const page = await restorePage(req.userId!, String(req.params.id));
  res.status(200).json({
    success: true,
    data: { page },
    message: "Page restored.",
  });
}

export async function permanentlyDeletePageController(
  req: AuthenticatedRequest,
  res: Response
) {
  const result = await permanentlyDeletePage(req.userId!, String(req.params.id));
  res.status(200).json({
    success: true,
    data: result,
    message: "Page permanently deleted.",
  });
}
