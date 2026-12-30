import { NavLink } from "react-router-dom";
import {
  CheckSquare,
  Home,
  LogOut,
  PanelLeftClose,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { PageTree } from "@/components/pages/PageTree";
import { SamortrMark } from "@/components/ui/SamortrIcons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { Page, User } from "@/types";

interface SidebarProps {
  user: User;
  pages: Page[];
  onCreatePage: (parentId?: string) => void;
  onToggleFavorite: (pageId: string) => void;
  onTrashPage: (pageId: string) => void;
  onOpenSearch: () => void;
  onLogout: () => void;
  onCollapse?: () => void;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "flex items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium border-[1.5px] transition-all duration-150",
    isActive
      ? "bg-[var(--bg-ink)] text-[var(--text-inverse)] border-[var(--border-ink)] shadow-[var(--shadow-card-sm)]"
      : "bg-transparent text-[var(--text-secondary)] border-transparent hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] hover:border-[var(--border-subtle)]",
  ].join(" ");

export function Sidebar({
  user,
  pages,
  onCreatePage,
  onToggleFavorite,
  onTrashPage,
  onOpenSearch,
  onLogout,
  onCollapse,
}: SidebarProps) {
  const favorites = pages.filter((p) => p.isFavorite);
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="flex h-full w-[260px] flex-col border-r-[1.5px] border-[var(--border-ink)] bg-[var(--bg-sidebar)] select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 h-[56px] border-b-[1.5px] border-[var(--border-subtle)]">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="widget-card-ink flex h-8 w-8 items-center justify-center rounded-xl">
            <SamortrMark className="h-5 w-5" />
          </div>
          <span className="text-[15px] font-bold tracking-tight">Samortr</span>
        </NavLink>

        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse sidebar"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Search trigger pill */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between gap-2 rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)] shadow-[var(--shadow-card-sm)] hover:-translate-y-[1px] transition-all"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search...
          </span>
          <kbd className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-[10px]">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Primary nav */}
      <nav className="px-3 space-y-1">
        <NavLink to="/" end className={navLinkClass}>
          <Home className="h-4 w-4" />
          Home
        </NavLink>
        <NavLink to="/favorites" className={navLinkClass}>
          <Star className="h-4 w-4" />
          Favorites
          {favorites.length > 0 && (
            <span className="ml-auto font-mono text-[10px] opacity-75 tabular-nums">
              {favorites.length}
            </span>
          )}
        </NavLink>
        <NavLink to="/tasks" className={navLinkClass}>
          <CheckSquare className="h-4 w-4" />
          Tasks
        </NavLink>
        <NavLink to="/trash" className={navLinkClass}>
          <Trash2 className="h-4 w-4" />
          Trash
        </NavLink>
      </nav>

      {/* Scrollable Page Tree */}
      <div className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
        <div className="flex items-center justify-between px-2 mb-1.5">
          <span className="micro-label">Pages</span>
          <button
            type="button"
            onClick={() => onCreatePage()}
            title="New page"
            aria-label="New page"
            className="flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-ink)] hover:text-[var(--text-inverse)] transition-colors"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <PageTree
          pages={pages}
          onCreateSubpage={(parentId) => onCreatePage(parentId)}
          onToggleFavorite={onToggleFavorite}
          onTrashPage={onTrashPage}
        />
      </div>

      {/* Footer: Profile + Theme + Logout */}
      <div className="border-t-[1.5px] border-[var(--border-subtle)] p-3 space-y-2.5">
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] font-mono text-[11px] font-bold">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
              {user.name}
            </p>
            <p className="truncate text-[10px] text-[var(--text-muted)]">
              {user.email}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border-[1.5px] border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--danger)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Exit
          </button>
        </div>
      </div>
    </aside>
  );
}
