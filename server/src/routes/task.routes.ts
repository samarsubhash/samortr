import { Router } from "express";
import {
  createTaskController,
  deleteTaskController,
  getTaskController,
  listTasksController,
  updateTaskController,
} from "../controllers/task.controller.js";
import { requireAuth, verifyCsrf } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createTaskSchema,
  updateTaskSchema,
} from "../validators/task.validator.js";

const router = Router();

router.use(requireAuth, verifyCsrf);

router.get("/", asyncHandler(listTasksController));
router.post("/", validateBody(createTaskSchema), asyncHandler(createTaskController));
router.get("/:id", asyncHandler(getTaskController));
router.patch("/:id", validateBody(updateTaskSchema), asyncHandler(updateTaskController));
router.delete("/:id", asyncHandler(deleteTaskController));

export default router;
