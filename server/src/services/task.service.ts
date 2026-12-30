import mongoose from "mongoose";
import { Page } from "../models/Page.js";
import { Task, type ITask, type TaskPriority, type TaskStatus } from "../models/Task.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "../validators/task.validator.js";

function assertValidId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "INVALID_ID", "Invalid task identifier.");
  }
}

export async function listTasks(
  ownerId: string,
  filters: {
    status?: TaskStatus;
    priority?: TaskPriority;
    sort?: "dueDate" | "createdAt";
  } = {}
): Promise<ITask[]> {
  const query: Record<string, unknown> = { ownerId };
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;

  const sortOrder: Record<string, 1 | -1> =
    filters.sort === "dueDate"
      ? { dueDate: 1, createdAt: -1 }
      : { createdAt: -1 };

  return Task.find(query).sort(sortOrder).exec();
}

export async function getTaskById(ownerId: string, taskId: string): Promise<ITask> {
  assertValidId(taskId);
  const task = await Task.findOne({ _id: taskId, ownerId }).exec();
  if (!task) {
    throw new AppError(404, "TASK_NOT_FOUND", "Task not found.");
  }
  return task;
}

export async function createTask(
  ownerId: string,
  input: CreateTaskInput
): Promise<ITask> {
  if (input.pageId) {
    const ownedPage = await Page.findOne({
      _id: input.pageId,
      ownerId,
      deletedAt: null,
    }).lean();
    if (!ownedPage) {
      throw new AppError(404, "PAGE_NOT_FOUND", "Linked page not found.");
    }
  }

  return Task.create({
    ownerId,
    title: input.title,
    description: input.description ?? "",
    status: input.status ?? "todo",
    priority: input.priority ?? "medium",
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
    pageId: input.pageId ?? null,
  });
}

export async function updateTask(
  ownerId: string,
  taskId: string,
  input: UpdateTaskInput
): Promise<ITask> {
  assertValidId(taskId);

  if (input.pageId) {
    const ownedPage = await Page.findOne({
      _id: input.pageId,
      ownerId,
      deletedAt: null,
    }).lean();
    if (!ownedPage) {
      throw new AppError(404, "PAGE_NOT_FOUND", "Linked page not found.");
    }
  }

  const updateSet: Record<string, unknown> = {};
  if (input.title !== undefined) updateSet.title = input.title;
  if (input.description !== undefined) updateSet.description = input.description;
  if (input.status !== undefined) updateSet.status = input.status;
  if (input.priority !== undefined) updateSet.priority = input.priority;
  if (input.dueDate !== undefined) {
    updateSet.dueDate = input.dueDate ? new Date(input.dueDate) : null;
  }
  if (input.pageId !== undefined) updateSet.pageId = input.pageId;

  const updated = await Task.findOneAndUpdate(
    { _id: taskId, ownerId },
    { $set: updateSet },
    { new: true, runValidators: true }
  ).exec();

  if (!updated) {
    throw new AppError(404, "TASK_NOT_FOUND", "Task not found.");
  }

  return updated;
}

export async function deleteTask(ownerId: string, taskId: string): Promise<void> {
  assertValidId(taskId);
  const result = await Task.findOneAndDelete({ _id: taskId, ownerId }).exec();
  if (!result) {
    throw new AppError(404, "TASK_NOT_FOUND", "Task not found.");
  }
}
