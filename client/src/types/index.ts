export type ThemeMode = "light" | "dark";

export interface UserPreferences {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface Page {
  _id: string;
  ownerId: string;
  parentId: string | null;
  title: string;
  icon: string;
  coverImage: string | null;
  content: Record<string, unknown>;
  plainText: string;
  isFavorite: boolean;
  deletedAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = "todo" | "in_progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  _id: string;
  ownerId: string;
  pageId: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
