import mongoose from "mongoose";
import { z } from "zod";

const ALLOWED_COVER_PRESETS = new Set([
  "preset:ink-grid",
  "preset:paper-dots",
  "preset:stone-stripes",
  "preset:violet-mist",
]);

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid identifier format.",
  });

const coverImageSchema = z
  .string()
  .max(500)
  .refine(
    (val) => {
      if (ALLOWED_COVER_PRESETS.has(val)) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Cover image must be a valid HTTPS URL or supported preset." }
  )
  .nullable();

const contentSchema = z
  .record(z.unknown())
  .refine((val) => Object.keys(val).length <= 50, {
    message: "Content object has too many top-level keys.",
  })
  .refine((val) => JSON.stringify(val).length <= 250_000, {
    message: "Content payload exceeds maximum allowed size.",
  });

export const createPageSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    parentId: objectIdSchema.nullable().optional(),
    icon: z.string().trim().max(40).optional(),
    coverImage: coverImageSchema.optional(),
    content: contentSchema.optional(),
  })
  .strip();

export const updatePageSchema = z
  .object({
    title: z.string().trim().max(200).optional(),
    icon: z.string().trim().max(40).optional(),
    coverImage: coverImageSchema.optional(),
    content: contentSchema.optional(),
    expectedVersion: z.number().int().positive().max(10_000_000).optional(),
  })
  .strip();

export const movePageSchema = z
  .object({
    parentId: objectIdSchema.nullable(),
  })
  .strip();

export type CreatePageInput = z.infer<typeof createPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;
export type MovePageInput = z.infer<typeof movePageSchema>;
