import { Router } from "express";
import {
  createPageController,
  duplicatePageController,
  getPageController,
  listPagesController,
  movePageController,
  permanentlyDeletePageController,
  restorePageController,
  toggleFavoriteController,
  trashPageController,
  updatePageController,
} from "../controllers/page.controller.js";
import { requireAuth, verifyCsrf } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createPageSchema,
  movePageSchema,
  updatePageSchema,
} from "../validators/page.validator.js";

const router = Router();

router.use(requireAuth, verifyCsrf);

router.get("/", asyncHandler(listPagesController));
router.post("/", validateBody(createPageSchema), asyncHandler(createPageController));
router.get("/:id", asyncHandler(getPageController));
router.patch("/:id", validateBody(updatePageSchema), asyncHandler(updatePageController));
router.delete("/:id", asyncHandler(trashPageController));

router.post("/:id/duplicate", asyncHandler(duplicatePageController));
router.patch("/:id/favorite", asyncHandler(toggleFavoriteController));
router.patch("/:id/move", validateBody(movePageSchema), asyncHandler(movePageController));
router.patch("/:id/restore", asyncHandler(restorePageController));
router.delete("/:id/permanent", asyncHandler(permanentlyDeletePageController));

export default router;
