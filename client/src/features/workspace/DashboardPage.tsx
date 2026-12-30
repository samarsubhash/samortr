import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckSquare,
  FilePlus2,
  Plus,
  Search,
  Star,
} from "lucide-react";
import { getDashboardApi } from "@/api/dashboard.api";
import { createPageApi, toggleFavoriteApi } from "@/api/pages.api";
import { PageIcon } from "@/components/pages/PageIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { GaugeBar } from "@/components/ui/GaugeBar";
import {
  CatNapIcon,
  CatRunIcon,
  CatSitIcon,
  CatSnackIcon,
} from "@/components/ui/SamortrIcons";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuthStore } from "@/stores/useAuthStore";
import { formatRelativeDate, getGreeting } from "@/utils/date";

const WEEK_DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function ClockWidget() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const dayNum = String(now.getDate()).padStart(2, "0");
  const monthLabel = now.toLocaleDateString(undefined, { month: "short" });
  const weekdayIndex = now.getDay();

  return (
    <div className="widget-card p-5 flex flex-col justify-between gap-4 h-full">
      <div className="flex items-center justify-between gap-1 rounded-full bg-[var(--bg-ink)] px-2.5 py-1 text-[var(--text-inverse)]">
        {WEEK_DAYS.map((day, idx) => (
          <span
            key={day}
            className={[
              "font-mono text-[9px] tracking-wider px-1.5 py-0.5 rounded-full transition-colors",
              idx === weekdayIndex
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] font-bold"
                : "opacity-60",
            ].join(" ")}
          >
            {day}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--bg-ink)] text-[var(--text-inverse)]">
          <span className="font-mono text-2xl font-bold leading-none tabular-nums">
            {dayNum}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider opacity-75 mt-0.5">
            {monthLabel}
          </span>
        </div>

        <div className="text-right">
          <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums leading-none">
            {hh}:{mm}
            <span className="text-base text-[var(--text-muted)]">:{ss}</span>
          </div>
          <p className="micro-label mt-1.5">Local Time</p>
        </div>
      </div>
    </div>
  );
}

export function DashboardPage({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const firstName = user?.name?.split(" ")[0] ?? "";

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboardApi,
  });

  const createMutation = useMutation({
    mutationFn: () => createPageApi({ title: "Untitled" }),
    onSuccess: (page) => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate(`/pages/${page._id}`);
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: (id: string) => toggleFavoriteApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const stats = data?.stats ?? {
    totalPages: 0,
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
    upcomingTasks: 0,
  };
  const taskCompletionPct =
    stats.totalTasks > 0
      ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
      : 0;

  // Dynamic focus stage tied to real task completion percentage
  const focusStage: "light" | "steady" | "full" =
    taskCompletionPct >= 75 ? "full" : taskCompletionPct >= 30 ? "steady" : "light";

  return (
    <div className="mx-auto max-w-5xl px-5 py-7 md:px-8 md:py-10 space-y-6">
      {/* Top Bento Row: Greeting + Tactile Clock */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="widget-card lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <Badge variant="outline">Samortr</Badge>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight pt-1">
                {getGreeting()}
                {firstName ? `, ${firstName}.` : "."}
              </h1>
            </div>
            <CatRunIcon className="h-12 w-16 shrink-0 text-[var(--text-primary)] hidden sm:block" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
            >
              <Plus className="h-3.5 w-3.5" />
              New Page
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/tasks")}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              Tasks
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenSearch?.()}
            >
              <Search className="h-3.5 w-3.5" />
              Search
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/favorites")}
            >
              <Star className="h-3.5 w-3.5" />
              Favorites
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <ClockWidget />
        </div>
      </section>

      {/* Task Overview + Focus State Mascot Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="widget-card-ink lg:col-span-6 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-75">
              Task Overview
            </span>
            <span className="font-mono text-xs opacity-75 tabular-nums">
              {taskCompletionPct}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total", value: stats.totalTasks },
              { label: "Pending", value: stats.pendingTasks },
              { label: "Done", value: stats.completedTasks },
              { label: "Soon", value: stats.upcomingTasks },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-current/25 px-3 py-3"
              >
                <div className="font-mono text-2xl font-bold tabular-nums leading-none">
                  {String(item.value).padStart(2, "0")}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider opacity-70 mt-1.5">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <div className="h-3.5 w-full rounded-full border border-current/50 p-[2px]">
            <div
              className="h-full rounded-full bg-current transition-all duration-300"
              style={{ width: `${taskCompletionPct}%` }}
            />
          </div>
        </div>

        {/* Aesthetic ink-cat state strip echoing the user's illustration */}
        <div className="widget-card lg:col-span-6 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="micro-label">Focus State</span>
            <CatSnackIcon className="h-6 w-6 text-[var(--text-primary)] opacity-80" />
          </div>

          <div className="flex items-center justify-between gap-2 py-1">
            {[
              { key: "light", label: "Light", round: "sm" as const },
              { key: "steady", label: "Steady", round: "md" as const },
              { key: "full", label: "Full", round: "lg" as const },
            ].map((stage, idx) => {
              const active = focusStage === stage.key;
              return (
                <div key={stage.key} className="contents">
                  <div
                    className={[
                      "flex flex-col items-center gap-1.5 px-3 py-2 rounded-2xl border-[1.5px] transition-all flex-1",
                      active
                        ? "border-[var(--border-ink)] bg-[var(--bg-surface-muted)] shadow-[var(--shadow-card-sm)] scale-[1.03]"
                        : "border-transparent opacity-45",
                    ].join(" ")}
                  >
                    <CatSitIcon className="h-12 w-12" round={stage.round} />
                    <span className="font-mono text-[10px] uppercase tracking-wider font-semibold">
                      {stage.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  )}
                </div>
              );
            })}
          </div>

          <GaugeBar
            value={Math.min(stats.totalPages, 20)}
            max={20}
            label="Library"
            sublabel={`${stats.totalPages} pages`}
            height="sm"
          />
        </div>
      </section>

      {/* Recently Edited Pages */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="micro-label">Recently Edited</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => createMutation.mutate()}
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            New
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full rounded-[var(--radius-xl)]" />
            ))}
          </div>
        ) : data && data.recentPages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.recentPages.map((page) => (
              <div
                key={page._id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/pages/${page._id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") navigate(`/pages/${page._id}`);
                }}
                className="widget-card widget-card-interactive p-5 flex flex-col justify-between gap-3 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface-muted)]">
                    <PageIcon name={page.icon} className="h-4 w-4" />
                  </div>
                  <button
                    type="button"
                    aria-label={page.isFavorite ? "Remove favorite" : "Add favorite"}
                    onClick={(e) => {
                      e.stopPropagation();
                      favoriteMutation.mutate(page._id);
                    }}
                    className="p-1.5 rounded-full hover:bg-[var(--bg-surface-muted)] transition-colors"
                  >
                    <Star
                      className={[
                        "h-4 w-4",
                        page.isFavorite
                          ? "fill-current text-[var(--warning)]"
                          : "text-[var(--text-muted)]",
                      ].join(" ")}
                    />
                  </button>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-semibold truncate">
                    {page.title || "Untitled"}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 min-h-[2rem]">
                    {page.plainText || "Blank page"}
                  </p>
                </div>

                <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
                  {formatRelativeDate(page.updatedAt)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CatNapIcon className="h-7 w-9" />}
            title="No pages yet"
            description="Create your first page to begin."
            action={
              <Button variant="primary" size="sm" onClick={() => createMutation.mutate()}>
                <Plus className="h-3.5 w-3.5" />
                New page
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
