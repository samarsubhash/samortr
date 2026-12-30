import { Page } from "../models/Page.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function searchPages(ownerId: string, rawQuery: string) {
  const query = rawQuery.trim().slice(0, 120);

  if (!query) {
    return Page.find({ ownerId, deletedAt: null })
      .sort({ updatedAt: -1 })
      .limit(8)
      .select("_id title icon plainText isFavorite updatedAt")
      .lean();
  }

  const pattern = new RegExp(escapeRegex(query), "i");
  return Page.find({
    ownerId,
    deletedAt: null,
    $or: [{ title: pattern }, { plainText: pattern }],
  })
    .sort({ updatedAt: -1 })
    .limit(20)
    .select("_id title icon plainText isFavorite updatedAt")
    .lean();
}
