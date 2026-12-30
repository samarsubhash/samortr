import type { ApiSuccess, ThemeMode, User } from "@/types";
import { apiClient, setCsrfToken } from "./client";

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

interface AuthResponse {
  user: User;
  csrfToken?: string;
}

export async function registerApi(payload: RegisterPayload): Promise<User> {
  const { data } = await apiClient.post<ApiSuccess<AuthResponse>>(
    "/auth/register",
    payload
  );
  if (data.data.csrfToken) setCsrfToken(data.data.csrfToken);
  return data.data.user;
}

export async function loginApi(payload: LoginPayload): Promise<User> {
  const { data } = await apiClient.post<ApiSuccess<AuthResponse>>(
    "/auth/login",
    payload
  );
  if (data.data.csrfToken) setCsrfToken(data.data.csrfToken);
  return data.data.user;
}

export async function logoutApi(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    setCsrfToken(null);
  }
}

export async function getMeApi(): Promise<User> {
  const { data } = await apiClient.get<ApiSuccess<AuthResponse>>("/auth/me");
  if (data.data.csrfToken) setCsrfToken(data.data.csrfToken);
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
