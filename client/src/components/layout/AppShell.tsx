import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Menu, PanelLeftOpen } from "lucide-react";
import {
  createPageApi,
  listPagesApi,
  toggleFavoriteApi,
  trashPageApi,
} from "@/api/pages.api";
import { useAuthStore } from "@/stores/useAuthStore";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: ReactNode;
  title?: string;
  topbarRight?: ReactNode;
  onOpenSearch?: () => void;
}

export function AppShell({
  children,
  title = "Workspace",
  topbarRight,
  onOpenSearch,
}: AppShellProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuthStore();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: pages = [] } = useQuery({
    queryKey: ["pages", "active"],
    queryFn: () => listPagesApi({ trashed: false }),
    enabled: Boolean(user),
  });

  const createMutation = useMutation({
    mutationFn: (parentId?: string) => createPageApi({ parentId: parentId ?? null }),
    onSuccess: (page) => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setMobileOpen(false);
      navigate(`/pages/${page._id}`);
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: (pageId: string) => toggleFavoriteApi(pageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const trashMutation = useMutation({
    mutationFn: (pageId: string) => trashPageApi(pageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  if (!user) return null;

  const sidebarContent = (
    <Sidebar
      user={user}
      pages={pages}
      onCreatePage={(parentId) => createMutation.mutate(parentId)}
      onToggleFavorite={(pageId) => favoriteMutation.mutate(pageId)}
      onTrashPage={(pageId) => trashMutation.mutate(pageId)}
      onOpenSearch={() => onOpenSearch?.()}
      onLogout={() => void logout()}
      onCollapse={() => setSidebarOpen(false)}
    />
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop sidebar */}
      <div
        className={[
          "hidden md:block shrink-0 transition-all duration-200 overflow-hidden",
          sidebarOpen ? "w-[260px]" : "w-0",
        ].join(" ")}
      >
        {sidebarContent}
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main area */}
      <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
        <header className="flex h-[56px] shrink-0 items-center justify-between gap-3 border-b-[1.5px] border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-4 md:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-1.5 rounded-lg border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)]"
            >
              <Menu className="h-4 w-4" />
            </button>

            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Expand sidebar"
                className="hidden md:inline-flex p-1.5 rounded-lg border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <span className="truncate text-sm font-semibold">{title}</span>
          </div>

          <div className="flex items-center gap-2">{topbarRight}</div>
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
