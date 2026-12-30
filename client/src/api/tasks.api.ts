import type { ApiSuccess, Task, TaskPriority, TaskStatus } from "@/types";
import { apiClient } from "./client";

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  pageId?: string | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  pageId?: string | null;
}

export async function listTasksApi(params?: {
  status?: TaskStatus;
  priority?: TaskPriority;
  sort?: "dueDate" | "createdAt";
}): Promise<Task[]> {
  const { data } = await apiClient.get<ApiSuccess<{ tasks: Task[] }>>("/tasks", {
    params,
  });
  return data.data.tasks;
}

export async function createTaskApi(payload: CreateTaskPayload): Promise<Task> {
  const { data } = await apiClient.post<ApiSuccess<{ task: Task }>>(
    "/tasks",
    payload
  );
  return data.data.task;
}

export async function updateTaskApi(
  id: string,
  payload: UpdateTaskPayload
): Promise<Task> {
  const { data } = await apiClient.patch<ApiSuccess<{ task: Task }>>(
    `/tasks/${id}`,
    payload
  );
  return data.data.task;
}

export async function deleteTaskApi(id: string): Promise<void> {
  await apiClient.delete(`/tasks/${id}`);
}
