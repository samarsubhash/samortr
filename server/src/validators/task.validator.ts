import mongoose from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid identifier format.",
  });

const dueDateSchema = z
  .string()
  .datetime({ offset: true })
  .refine(
    (val) => {
      const year = new Date(val).getUTCFullYear();
      return year >= 2000 && year <= 2100;
    },
    { message: "Due date must be between year 2000 and 2100." }
  )
  .nullable();

export const createTaskSchema = z
  .object({
    title: z.string().trim().min(1, "Task title is required.").max(200),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(["todo", "in_progress", "completed"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    dueDate: dueDateSchema.optional(),
    pageId: objectIdSchema.nullable().optional(),
  })
  .strip();

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1, "Task title is required.").max(200).optional(),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(["todo", "in_progress", "completed"]).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
    dueDate: dueDateSchema.optional(),
    pageId: objectIdSchema.nullable().optional(),
  })
  .strip();

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
