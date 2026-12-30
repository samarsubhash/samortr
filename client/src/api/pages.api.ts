import type { ApiSuccess, Page } from "@/types";
import { apiClient } from "./client";

export interface CreatePagePayload {
  title?: string;
  parentId?: string | null;
  icon?: string;
  coverImage?: string | null;
  content?: Record<string, unknown>;
}

export interface UpdatePagePayload {
  title?: string;
  icon?: string;
  coverImage?: string | null;
  content?: Record<string, unknown>;
  expectedVersion?: number;
}

export async function listPagesApi(params?: {
  trashed?: boolean;
  favorite?: boolean;
}): Promise<Page[]> {
  const { data } = await apiClient.get<ApiSuccess<{ pages: Page[] }>>("/pages", {
    params,
  });
  return data.data.pages;
}

export async function getPageApi(id: string): Promise<Page> {
  const { data } = await apiClient.get<ApiSuccess<{ page: Page }>>(`/pages/${id}`);
  return data.data.page;
}

export async function createPageApi(payload: CreatePagePayload = {}): Promise<Page> {
  const { data } = await apiClient.post<ApiSuccess<{ page: Page }>>(
    "/pages",
    payload
  );
  return data.data.page;
}

export async function updatePageApi(
  id: string,
  payload: UpdatePagePayload
): Promise<Page> {
  const { data } = await apiClient.patch<ApiSuccess<{ page: Page }>>(
    `/pages/${id}`,
    payload
  );
  return data.data.page;
}

export async function toggleFavoriteApi(id: string): Promise<Page> {
  const { data } = await apiClient.patch<ApiSuccess<{ page: Page }>>(
    `/pages/${id}/favorite`
  );
  return data.data.page;
}

export async function movePageApi(id: string, parentId: string | null): Promise<Page> {
  const { data } = await apiClient.patch<ApiSuccess<{ page: Page }>>(
    `/pages/${id}/move`,
    { parentId }
  );
  return data.data.page;
}

export async function duplicatePageApi(id: string): Promise<Page> {
  const { data } = await apiClient.post<ApiSuccess<{ page: Page }>>(
    `/pages/${id}/duplicate`
  );
  return data.data.page;
}

export async function trashPageApi(id: string): Promise<void> {
  await apiClient.delete(`/pages/${id}`);
}

export async function restorePageApi(id: string): Promise<Page> {
  const { data } = await apiClient.patch<ApiSuccess<{ page: Page }>>(
    `/pages/${id}/restore`
  );
  return data.data.page;
}

export async function permanentlyDeletePageApi(id: string): Promise<void> {
  await apiClient.delete(`/pages/${id}/permanent`);
}
