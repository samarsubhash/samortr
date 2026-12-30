import type { ApiSuccess, ThemeMode, User } from "@/types";
import { apiClient } from "./client";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function registerApi(payload: RegisterPayload): Promise<User> {
  const { data } = await apiClient.post<ApiSuccess<{ user: User }>>(
    "/auth/register",
    payload
  );
  return data.data.user;
}

export async function loginApi(payload: LoginPayload): Promise<User> {
  const { data } = await apiClient.post<ApiSuccess<{ user: User }>>(
    "/auth/login",
    payload
  );
  return data.data.user;
}

export async function logoutApi(): Promise<void> {
  await apiClient.post("/auth/logout");
}

export async function getMeApi(): Promise<User> {
  const { data } = await apiClient.get<ApiSuccess<{ user: User }>>("/auth/me");
  return data.data.user;
}

export async function updatePreferencesApi(prefs: {
  theme?: ThemeMode;
  sidebarCollapsed?: boolean;
}): Promise<User> {
  const { data } = await apiClient.patch<ApiSuccess<{ user: User }>>(
    "/auth/preferences",
    prefs
  );
  return data.data.user;
}
