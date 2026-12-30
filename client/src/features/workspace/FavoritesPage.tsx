import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { listPagesApi, toggleFavoriteApi } from "@/api/pages.api";
import { PageIcon } from "@/components/pages/PageIcon";
import { CatNapIcon } from "@/components/ui/SamortrIcons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatRelativeDate } from "@/utils/date";

export function FavoritesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: pages = [], isLoading } = useQuery({
    queryKey: ["pages", "favorites"],
    queryFn: () => listPagesApi({ trashed: false, favorite: true }),
  });

  const unfavoriteMutation = useMutation({
    mutationFn: (id: string) => toggleFavoriteApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return (
    <div className="mx-auto max-w-5xl px-5 py-7 md:px-8 md:py-10 space-y-6">
      <header className="space-y-1">
        <p className="micro-label">Pinned Library</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Favorites</h1>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-[var(--radius-xl)]" />
          ))}
        </div>
      ) : pages.length === 0 ? (
        <EmptyState
          icon={<CatNapIcon className="h-7 w-9" />}
          title="No favorites yet"
          description="Star important pages to keep them right here."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((page) => (
            <div
              key={page._id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/pages/${page._id}`)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") navigate(`/pages/${page._id}`);
              }}
              className="widget-card widget-card-interactive p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface-muted)]">
                  <PageIcon name={page.icon} className="h-4 w-4" />
                </div>
                <button
                  type="button"
                  aria-label="Remove favorite"
                  onClick={(e) => {
                    e.stopPropagation();
                    unfavoriteMutation.mutate(page._id);
                  }}
                  className="p-1.5 rounded-full hover:bg-[var(--bg-surface-muted)]"
                >
                  <Star className="h-4 w-4 fill-current text-[var(--warning)]" />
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
                Edited {formatRelativeDate(page.updatedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
