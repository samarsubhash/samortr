import { create } from "zustand";
import { getMeApi, logoutApi } from "@/api/auth.api";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  isInitialized: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  bootstrapSession: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isInitialized: false,
  isLoading: false,

  setUser: (user) => set({ user, isInitialized: true }),

  bootstrapSession: async () => {
    set({ isLoading: true });
    try {
      const user = await getMeApi();
      set({ user, isInitialized: true, isLoading: false });
    } catch {
      set({ user: null, isInitialized: true, isLoading: false });
    }
  },

  logout: async () => {
    try {
      await logoutApi();
    } finally {
      set({ user: null });
    }
  },
}));
