import axios, { type AxiosError } from "axios";
import type { ApiError } from "@/types";

const CSRF_COOKIE_NAME = "notely_csrf";
const CSRF_HEADER_NAME = "x-csrf-token";

let inMemoryCsrfToken: string | null = null;

export function setCsrfToken(token: string | null): void {
  inMemoryCsrfToken = token;
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method ?? "get").toUpperCase();
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    const csrfToken = inMemoryCsrfToken ?? readCookie(CSRF_COOKIE_NAME);
    if (csrfToken) {
      config.headers.set(CSRF_HEADER_NAME, csrfToken);
    }
  }
  return config;
});

export function extractApiError(err: unknown): {
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
} {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<ApiError>;
    const payload = axiosErr.response?.data?.error;
    if (payload) {
      return {
        message: payload.message,
        fieldErrors:
          payload.details && typeof payload.details === "object"
            ? (payload.details as Record<string, string[] | undefined>)
            : undefined,
      };
    }
    if (axiosErr.code === "ERR_NETWORK") {
      return { message: "Unable to reach the server. Please check your connection." };
    }
  }
  return { message: "Something went wrong. Please try again." };
}
