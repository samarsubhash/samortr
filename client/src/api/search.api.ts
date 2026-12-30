import type { ApiSuccess } from "@/types";
import { apiClient } from "./client";
import type { DashboardPageSummary } from "./dashboard.api";

export async function searchPagesApi(query: string): Promise<DashboardPageSummary[]> {
  const { data } = await apiClient.get<ApiSuccess<{ results: DashboardPageSummary[] }>>(
    "/search",
    { params: { q: query } }
  );
  return data.data.results;
}
