import { create } from "zustand";
import type { ThemeMode } from "@/types";

interface ThemeState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const getInitialTheme = (): ThemeMode => {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem("notely-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const applyThemeToDom = (theme: ThemeMode) => {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.classList.toggle("dark", theme === "dark");
};

export const useThemeStore = create<ThemeState>((set) => {
  const initial = getInitialTheme();
  applyThemeToDom(initial);

  return {
    theme: initial,
    setTheme: (theme) => {
      window.localStorage.setItem("notely-theme", theme);
      applyThemeToDom(theme);
      set({ theme });
    },
    toggleTheme: () =>
      set((state) => {
        const next: ThemeMode = state.theme === "light" ? "dark" : "light";
        window.localStorage.setItem("notely-theme", next);
        applyThemeToDom(next);
        return { theme: next };
      }),
  };
});
