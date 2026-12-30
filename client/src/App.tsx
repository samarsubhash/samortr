import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { TasksPage } from "@/features/tasks/TasksPage";
import { DashboardPage } from "@/features/workspace/DashboardPage";
import { DocumentPage } from "@/features/workspace/DocumentPage";
import { FavoritesPage } from "@/features/workspace/FavoritesPage";
import { TrashPage } from "@/features/workspace/TrashPage";
import { useAuthStore } from "@/stores/useAuthStore";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRoutes() {
  const bootstrapSession = useAuthStore((s) => s.bootstrapSession);
  const user = useAuthStore((s) => s.user);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    void bootstrapSession();
  }, [bootstrapSession]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (!user) return;
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [user]);

  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell title="Home" onOpenSearch={() => setSearchOpen(true)}>
                <DashboardPage onOpenSearch={() => setSearchOpen(true)} />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/pages/:id"
          element={
            <ProtectedRoute>
              <AppShell title="Document" onOpenSearch={() => setSearchOpen(true)}>
                <DocumentPage />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <AppShell title="Favorites" onOpenSearch={() => setSearchOpen(true)}>
                <FavoritesPage />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <AppShell title="Tasks" onOpenSearch={() => setSearchOpen(true)}>
                <TasksPage />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/trash"
          element={
            <ProtectedRoute>
              <AppShell title="Trash" onOpenSearch={() => setSearchOpen(true)}>
                <TrashPage />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {user && (
        <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
