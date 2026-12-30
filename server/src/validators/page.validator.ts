import mongoose from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid identifier format.",
  });

const coverImageSchema = z
  .string()
  .max(500)
  .refine(
    (val) =>
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("preset:"),
    { message: "Cover image must be a valid URL or preset." }
  )
  .nullable();

export const createPageSchema = z.object({
  title: z.string().trim().max(200).optional(),
  parentId: objectIdSchema.nullable().optional(),
  icon: z.string().trim().max(40).optional(),
  coverImage: coverImageSchema.optional(),
  content: z.record(z.unknown()).optional(),
});

export const updatePageSchema = z.object({
  title: z.string().trim().max(200).optional(),
  icon: z.string().trim().max(40).optional(),
  coverImage: coverImageSchema.optional(),
  content: z.record(z.unknown()).optional(),
  expectedVersion: z.number().int().positive().optional(),
});

export const movePageSchema = z.object({
  parentId: objectIdSchema.nullable(),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;
export type MovePageInput = z.infer<typeof movePageSchema>;
