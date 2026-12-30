import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCcw, Trash2 } from "lucide-react";
import {
  listPagesApi,
  permanentlyDeletePageApi,
  restorePageApi,
} from "@/api/pages.api";
import { PageIcon } from "@/components/pages/PageIcon";
import { Button } from "@/components/ui/Button";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { CatNapIcon } from "@/components/ui/SamortrIcons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatRelativeDate } from "@/utils/date";

export function TrashPage() {
  const queryClient = useQueryClient();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { data: trashedPages = [], isLoading } = useQuery({
    queryKey: ["pages", "trashed"],
    queryFn: () => listPagesApi({ trashed: true }),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => restorePageApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const deleteForeverMutation = useMutation({
    mutationFn: (id: string) => permanentlyDeletePageApi(id),
    onSuccess: () => {
      setConfirmDeleteId(null);
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-5 py-7 md:px-8 md:py-10 space-y-6">
      <header className="space-y-1">
        <p className="micro-label">Recovery Bin</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Trash</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Restore accidentally deleted pages or remove them permanently.
        </p>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-[var(--radius-lg)]" />
          ))}
        </div>
      ) : trashedPages.length === 0 ? (
        <EmptyState
          icon={<CatNapIcon className="h-7 w-9" />}
          title="Trash is empty"
          description="Deleted pages appear here for recovery."
        />
      ) : (
        <div className="space-y-3">
          {trashedPages.map((page) => (
            <div
              key={page._id}
              className="widget-card px-5 py-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface-muted)]">
                  <PageIcon name={page.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {page.title || "Untitled"}
                  </p>
                  <p className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
                    Deleted {page.deletedAt ? formatRelativeDate(page.deletedAt) : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => restoreMutation.mutate(page._id)}
                  disabled={restoreMutation.isPending}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDeleteId(page._id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete forever
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(confirmDeleteId)}
        title="Permanently delete page?"
        description="This action cannot be undone. This page and any nested subpages inside it will be permanently removed from MongoDB."
        confirmLabel="Delete forever"
        isLoading={deleteForeverMutation.isPending}
        onConfirm={() => {
          if (confirmDeleteId) deleteForeverMutation.mutate(confirmDeleteId);
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
}
