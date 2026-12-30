import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import type { TaskPriority, TaskStatus } from "../models/Task.js";
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask,
} from "../services/task.service.js";

const validStatuses = new Set<TaskStatus>(["todo", "in_progress", "completed"]);
const validPriorities = new Set<TaskPriority>(["low", "medium", "high"]);

export async function listTasksController(
  req: AuthenticatedRequest,
  res: Response
) {
  const statusParam = typeof req.query.status === "string" ? req.query.status : undefined;
  const priorityParam =
    typeof req.query.priority === "string" ? req.query.priority : undefined;
  const sortParam = req.query.sort === "dueDate" ? "dueDate" : "createdAt";

  const tasks = await listTasks(req.userId!, {
    status: statusParam && validStatuses.has(statusParam as TaskStatus)
      ? (statusParam as TaskStatus)
      : undefined,
    priority: priorityParam && validPriorities.has(priorityParam as TaskPriority)
      ? (priorityParam as TaskPriority)
      : undefined,
    sort: sortParam,
  });

  res.status(200).json({
    success: true,
    data: { tasks },
  });
}

export async function getTaskController(
  req: AuthenticatedRequest,
  res: Response
) {
  const task = await getTaskById(req.userId!, String(req.params.id));
  res.status(200).json({
    success: true,
    data: { task },
  });
}

export async function createTaskController(
  req: AuthenticatedRequest,
  res: Response
) {
  const task = await createTask(req.userId!, req.body);
  res.status(201).json({
    success: true,
    data: { task },
  });
}

export async function updateTaskController(
  req: AuthenticatedRequest,
  res: Response
) {
  const task = await updateTask(req.userId!, String(req.params.id), req.body);
  res.status(200).json({
    success: true,
    data: { task },
  });
}

export async function deleteTaskController(
  req: AuthenticatedRequest,
  res: Response
) {
  await deleteTask(req.userId!, String(req.params.id));
  res.status(200).json({
    success: true,
    data: null,
    message: "Task deleted.",
  });
}
