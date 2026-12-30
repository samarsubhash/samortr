import { Page } from "../models/Page.js";
import { Task } from "../models/Task.js";

export async function getDashboardData(ownerId: string) {
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [recentPages, favoritePages, totalPages, totalTasks, pendingTasks, completedTasks, upcomingTasks] =
    await Promise.all([
      Page.find({ ownerId, deletedAt: null })
        .sort({ updatedAt: -1 })
        .limit(6)
        .select("_id title icon plainText isFavorite updatedAt parentId")
        .lean(),
      Page.find({ ownerId, deletedAt: null, isFavorite: true })
        .sort({ updatedAt: -1 })
        .limit(6)
        .select("_id title icon plainText isFavorite updatedAt")
        .lean(),
      Page.countDocuments({ ownerId, deletedAt: null }),
      Task.countDocuments({ ownerId }),
      Task.countDocuments({ ownerId, status: { $in: ["todo", "in_progress"] } }),
      Task.countDocuments({ ownerId, status: "completed" }),
      Task.countDocuments({
        ownerId,
        status: { $ne: "completed" },
        dueDate: { $gte: now, $lte: nextWeek },
      }),
    ]);

  return {
    recentPages,
    favoritePages,
    stats: {
      totalPages,
      totalTasks,
      pendingTasks,
      completedTasks,
      upcomingTasks,
    },
  };
}
