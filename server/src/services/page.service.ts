import mongoose from "mongoose";
import { Page, type IPage } from "../models/Page.js";
import { AppError } from "../utils/AppError.js";
import { extractPlainText } from "../utils/plainText.js";
import type {
  CreatePageInput,
  UpdatePageInput,
} from "../validators/page.validator.js";

function assertValidObjectId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, "INVALID_ID", "Invalid page identifier.");
  }
}

async function collectDescendantIds(
  ownerId: string,
  rootId: string
): Promise<mongoose.Types.ObjectId[]> {
  const allPages = await Page.find({ ownerId })
    .select("_id parentId")
    .lean();

  const childrenMap = new Map<string, string[]>();
  for (const p of allPages) {
    if (!p.parentId) continue;
    const key = p.parentId.toString();
    const list = childrenMap.get(key) ?? [];
    list.push(p._id.toString());
    childrenMap.set(key, list);
  }

  const result: mongoose.Types.ObjectId[] = [];
  const stack = [...(childrenMap.get(rootId) ?? [])];
  const visited = new Set<string>([rootId]);

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current)) continue;
    visited.add(current);
    result.push(new mongoose.Types.ObjectId(current));
    const kids = childrenMap.get(current);
    if (kids) stack.push(...kids);
  }

  return result;
}

export async function listPages(
  ownerId: string,
  options: { trashed?: boolean; favorite?: boolean } = {}
): Promise<IPage[]> {
  const filter: Record<string, unknown> = {
    ownerId,
    deletedAt: options.trashed ? { $ne: null } : null,
  };
  if (options.favorite) {
    filter.isFavorite = true;
  }

  return Page.find(filter)
    .sort({ updatedAt: -1 })
    .exec();
}

export async function getPageById(
  ownerId: string,
  pageId: string
): Promise<IPage> {
  assertValidObjectId(pageId);
  const page = await Page.findOne({ _id: pageId, ownerId }).exec();
  if (!page) {
    throw new AppError(404, "PAGE_NOT_FOUND", "Page not found.");
  }
  return page;
}

export async function createPage(
  ownerId: string,
  input: CreatePageInput
): Promise<IPage> {
  let parentObjectId: mongoose.Types.ObjectId | null = null;
  if (input.parentId) {
    const parent = await Page.findOne({
      _id: input.parentId,
      ownerId,
      deletedAt: null,
    }).lean();
    if (!parent) {
      throw new AppError(404, "PARENT_NOT_FOUND", "Parent page not found.");
    }
    parentObjectId = parent._id;
  }

  const content = input.content ?? {
    type: "doc",
    content: [{ type: "paragraph" }],
  };

  return Page.create({
    ownerId,
    parentId: parentObjectId,
    title: input.title?.trim() || "Untitled",
    icon: input.icon ?? "file-text",
    coverImage: input.coverImage ?? null,
    content,
    plainText: extractPlainText(content),
  });
}

export async function updatePage(
  ownerId: string,
  pageId: string,
  input: UpdatePageInput
): Promise<IPage> {
  assertValidObjectId(pageId);

  const updateSet: Record<string, unknown> = {};
  if (input.title !== undefined) updateSet.title = input.title.trim() || "Untitled";
  if (input.icon !== undefined) updateSet.icon = input.icon;
  if (input.coverImage !== undefined) updateSet.coverImage = input.coverImage;
  if (input.content !== undefined) {
    updateSet.content = input.content;
    updateSet.plainText = extractPlainText(input.content);
  }

  const query: Record<string, unknown> = {
    _id: pageId,
    ownerId,
    deletedAt: null,
  };
  if (input.expectedVersion !== undefined) {
    query.version = input.expectedVersion;
  }

  const updated = await Page.findOneAndUpdate(
    query,
    {
      $set: updateSet,
      $inc: { version: 1 },
    },
    { new: true, runValidators: true }
  ).exec();

  if (!updated) {
    const existing = await Page.findOne({ _id: pageId, ownerId }).lean();
    if (!existing) {
      throw new AppError(404, "PAGE_NOT_FOUND", "Page not found.");
    }
    if (existing.deletedAt) {
      throw new AppError(400, "PAGE_TRASHED", "Restore this page before editing.");
    }
    throw new AppError(
      409,
      "VERSION_CONFLICT",
      "This page was updated in another session. Please reload to sync.",
      { serverVersion: existing.version }
    );
  }

  return updated;
}

export async function toggleFavorite(
  ownerId: string,
  pageId: string
): Promise<IPage> {
  const page = await getPageById(ownerId, pageId);
  page.isFavorite = !page.isFavorite;
  await page.save();
  return page;
}

export async function movePage(
  ownerId: string,
  pageId: string,
  newParentId: string | null
): Promise<IPage> {
  const page = await getPageById(ownerId, pageId);
  if (page.deletedAt) {
    throw new AppError(400, "PAGE_TRASHED", "Cannot move a trashed page.");
  }

  if (newParentId === null) {
    page.parentId = null;
    await page.save();
    return page;
  }

  if (newParentId === pageId) {
    throw new AppError(
      400,
      "CIRCULAR_HIERARCHY",
      "A page cannot be moved inside itself."
    );
  }

  assertValidObjectId(newParentId);
  const targetParent = await Page.findOne({
    _id: newParentId,
    ownerId,
    deletedAt: null,
  }).lean();

  if (!targetParent) {
    throw new AppError(404, "PARENT_NOT_FOUND", "Destination parent page not found.");
  }

  // Walk upward from targetParent to guarantee pageId is never an ancestor
  let cursor: mongoose.Types.ObjectId | null = targetParent.parentId;
  const seen = new Set<string>([newParentId]);
  while (cursor) {
    const cursorStr = cursor.toString();
    if (cursorStr === pageId) {
      throw new AppError(
        400,
        "CIRCULAR_HIERARCHY",
        "A page cannot be moved inside one of its descendants."
      );
    }
    if (seen.has(cursorStr)) break;
    seen.add(cursorStr);
    const parentDoc = await Page.findOne({ _id: cursor, ownerId })
      .select("parentId")
      .lean();
    cursor = parentDoc?.parentId ?? null;
  }

  page.parentId = targetParent._id;
  await page.save();
  return page;
}

export async function duplicatePage(
  ownerId: string,
  pageId: string
): Promise<IPage> {
  const source = await getPageById(ownerId, pageId);
  return Page.create({
    ownerId,
    parentId: source.parentId,
    title: `${source.title} (Copy)`.slice(0, 200),
    icon: source.icon,
    coverImage: source.coverImage,
    content: source.content,
    plainText: source.plainText,
    isFavorite: false,
  });
}

export async function trashPage(
  ownerId: string,
  pageId: string
): Promise<{ trashedCount: number }> {
  const page = await getPageById(ownerId, pageId);
  const descendants = await collectDescendantIds(ownerId, pageId);
  const idsToTrash = [page._id, ...descendants];

  await Page.updateMany(
    { _id: { $in: idsToTrash }, ownerId },
    { $set: { deletedAt: new Date() } }
  );

  return { trashedCount: idsToTrash.length };
}

export async function restorePage(
  ownerId: string,
  pageId: string
): Promise<IPage> {
  const page = await getPageById(ownerId, pageId);
  const descendants = await collectDescendantIds(ownerId, pageId);
  const idsToRestore = [page._id, ...descendants];

  // Walk the ancestor chain; if any ancestor is still trashed or missing, promote to root
  let nextParentId = page.parentId;
  if (nextParentId) {
    let cursor: mongoose.Types.ObjectId | null = nextParentId;
    const seen = new Set<string>([page._id.toString()]);
    while (cursor) {
      const cursorStr = cursor.toString();
      if (seen.has(cursorStr)) {
        nextParentId = null;
        break;
      }
      seen.add(cursorStr);
      const ancestor: { parentId: mongoose.Types.ObjectId | null } | null =
        await Page.findOne({
          _id: cursor,
          ownerId,
          deletedAt: null,
        })
          .select("parentId")
          .lean();
      if (!ancestor) {
        nextParentId = null;
        break;
      }
      cursor = ancestor.parentId;
    }
  }

  await Page.updateMany(
    { _id: { $in: idsToRestore }, ownerId },
    { $set: { deletedAt: null } }
  );

  if (nextParentId !== page.parentId) {
    page.parentId = nextParentId;
  }
  page.deletedAt = null;
  await page.save();
  return page;
}

export async function permanentlyDeletePage(
  ownerId: string,
  pageId: string
): Promise<{ deletedCount: number }> {
  const page = await getPageById(ownerId, pageId);
  if (!page.deletedAt) {
    throw new AppError(
      400,
      "PAGE_NOT_TRASHED",
      "Move the page to trash before permanently deleting it."
    );
  }
  const descendants = await collectDescendantIds(ownerId, pageId);
  const idsToDelete = [page._id, ...descendants];

  const result = await Page.deleteMany({
    _id: { $in: idsToDelete },
    ownerId,
  });

  return { deletedCount: result.deletedCount ?? 0 };
}
