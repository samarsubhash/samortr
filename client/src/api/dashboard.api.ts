import type { ApiSuccess } from "@/types";
import { apiClient } from "./client";

export interface DashboardPageSummary {
  _id: string;
  title: string;
  icon: string;
  plainText: string;
  isFavorite: boolean;
  updatedAt: string;
  parentId?: string | null;
}

export interface DashboardData {
  recentPages: DashboardPageSummary[];
  favoritePages: DashboardPageSummary[];
  stats: {
    totalPages: number;
    totalTasks: number;
    pendingTasks: number;
    completedTasks: number;
    upcomingTasks: number;
  };
}

export async function getDashboardApi(): Promise<DashboardData> {
  const { data } = await apiClient.get<ApiSuccess<DashboardData>>("/dashboard");
  return data.data;
}
