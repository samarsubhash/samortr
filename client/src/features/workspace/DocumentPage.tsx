import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Copy,
  FilePlus2,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import {
  createPageApi,
  duplicatePageApi,
  getPageApi,
  listPagesApi,
  toggleFavoriteApi,
  trashPageApi,
} from "@/api/pages.api";
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { PageIcon, PAGE_ICON_KEYS } from "@/components/pages/PageIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAutosave } from "@/hooks/useAutosave";
import type { Page } from "@/types";
import { formatRelativeDate } from "@/utils/date";

const COVER_PRESETS: Record<string, string> = {
  "preset:ink-grid":
    "repeating-linear-gradient(0deg, transparent, transparent 23px, rgba(255,255,255,0.08) 24px), repeating-linear-gradient(90deg, transparent, transparent 23px, rgba(255,255,255,0.08) 24px), #1a1b1e",
  "preset:paper-dots":
    "radial-gradient(#1e1f22 1px, transparent 1px) 0 0 / 16px 16px, #ece8df",
  "preset:stone-stripes":
    "repeating-linear-gradient(-45deg, #e6e1d7, #e6e1d7 10px, #d5cfc3 10px, #d5cfc3 20px)",
  "preset:violet-mist":
    "linear-gradient(120deg, #ede9fe 0%, #f6f4ee 55%, #e6e1d7 100%)",
};

export function DocumentPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [iconMenuOpen, setIconMenuOpen] = useState(false);
  const [coverMenuOpen, setCoverMenuOpen] = useState(false);

  const { data: page, isLoading, isError, refetch } = useQuery({
    queryKey: ["page", id],
    queryFn: () => getPageApi(id),
    enabled: Boolean(id),
  });

  const { data: allPages = [] } = useQuery({
    queryKey: ["pages", "active"],
    queryFn: () => listPagesApi({ trashed: false }),
  });

  useEffect(() => {
    if (page) {
      setTitle(page.title);
    }
  }, [page?._id]);

  const autosave = useAutosave({
    pageId: id,
    initialVersion: page?.version ?? 1,
    onSaved: (updated: Page) => {
      queryClient.setQueryData(["page", id], updated);
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: () => toggleFavoriteApi(id),
    onSuccess: (updated) => {
      queryClient.setQueryData(["page", id], updated);
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: () => duplicatePageApi(id),
    onSuccess: (copy) => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate(`/pages/${copy._id}`);
    },
  });

  const subpageMutation = useMutation({
    mutationFn: () => createPageApi({ parentId: id, title: "Untitled" }),
    onSuccess: (sub) => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate(`/pages/${sub._id}`);
    },
  });

  const trashMutation = useMutation({
    mutationFn: () => trashPageApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pages"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      navigate("/");
    },
  });

  // Build breadcrumb path from parentId chain
  const breadcrumbs = useMemo(() => {
    if (!page) return [];
    const byId = new Map(allPages.map((p) => [p._id, p]));
    const trail: Page[] = [];
    const seen = new Set<string>([page._id]);
    let parentId = page.parentId;
    while (parentId && byId.has(parentId) && !seen.has(parentId)) {
      const parent = byId.get(parentId)!;
      seen.add(parent._id);
      trail.unshift(parent);
      parentId = parent.parentId;
    }
    return trail;
  }, [page, allPages]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-80 w-full rounded-[var(--radius-xl)]" />
      </div>
    );
  }

  if (isError || !page) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <div className="widget-card p-8 text-center space-y-4">
          <AlertTriangle className="h-8 w-8 mx-auto text-[var(--danger)]" />
          <h2 className="text-xl font-bold">Document not found</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            It may have been moved to trash or deleted.
          </p>
          <Button variant="primary" size="sm" onClick={() => navigate("/")}>
            Return home
          </Button>
        </div>
      </div>
    );
  }

  const coverStyle =
    page.coverImage && COVER_PRESETS[page.coverImage]
      ? { background: COVER_PRESETS[page.coverImage] }
      : page.coverImage
        ? { backgroundImage: `url(${page.coverImage})`, backgroundSize: "cover" }
        : null;

  return (
    <div className="pb-24">
      {/* Cover banner */}
      {coverStyle && (
        <div
          className="h-44 w-full border-b-[1.5px] border-[var(--border-ink)] relative"
          style={coverStyle}
        >
          <div className="absolute right-4 bottom-3 flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCoverMenuOpen((v) => !v)}
            >
              Change cover
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => autosave.queueSave({ coverImage: null })}
            >
              Remove
            </Button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-3xl px-5 pt-6 md:px-8 space-y-5">
        {/* Top utility row: Breadcrumbs + Save status + Page actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]"
          >
            <Link to="/" className="hover:text-[var(--text-primary)]">
              Home
            </Link>
            {breadcrumbs.map((crumb) => (
              <span key={crumb._id} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3 opacity-60" />
                <Link
                  to={`/pages/${crumb._id}`}
                  className="hover:text-[var(--text-primary)] truncate max-w-[140px]"
                >
                  {crumb.title || "Untitled"}
                </Link>
              </span>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            {/* Save status pill */}
            {autosave.status === "saving" && (
              <Badge variant="subtle">
                <Loader2 className="h-3 w-3 animate-spin" />
                Saving...
              </Badge>
            )}
            {autosave.status === "saved" && (
              <Badge variant="outline">
                <CheckCircle2 className="h-3 w-3 text-[var(--success)]" />
                Saved
              </Badge>
            )}
            {autosave.status === "error" && (
              <button
                type="button"
                onClick={autosave.retry}
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-1 text-[11px] font-medium text-[var(--danger)]"
              >
                <RefreshCw className="h-3 w-3" />
                Retry save
              </button>
            )}
            {autosave.status === "conflict" && (
              <button
                type="button"
                onClick={() => void refetch()}
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[var(--warning)] bg-[var(--warning-soft)] px-3 py-1 text-[11px] font-medium text-[var(--warning)]"
              >
                <AlertTriangle className="h-3 w-3" />
                Sync latest
              </button>
            )}

            <button
              type="button"
              onClick={() => favoriteMutation.mutate()}
              aria-label={page.isFavorite ? "Unfavorite page" : "Favorite page"}
              className="p-2 rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)] transition-colors"
            >
              <Star
                className={[
                  "h-3.5 w-3.5",
                  page.isFavorite ? "fill-current text-[var(--warning)]" : "",
                ].join(" ")}
              />
            </button>
            <button
              type="button"
              onClick={() => subpageMutation.mutate()}
              title="Add subpage"
              className="p-2 rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)] transition-colors"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => duplicateMutation.mutate()}
              title="Duplicate page"
              className="p-2 rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)] transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => trashMutation.mutate()}
              title="Move to trash"
              className="p-2 rounded-full border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)] hover:opacity-90 transition-opacity"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Save error notice */}
        {autosave.errorMessage && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-2.5 text-xs font-medium text-[var(--danger)]"
          >
            {autosave.errorMessage}
          </div>
        )}

        {/* Icon & Cover controls */}
        <div className="flex flex-wrap items-center gap-2 relative">
          <button
            type="button"
            onClick={() => {
              setIconMenuOpen((v) => !v);
              setCoverMenuOpen(false);
            }}
            className="flex h-12 w-12 items-center justify-center rounded-2xl border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] shadow-[var(--shadow-card-sm)] hover:-translate-y-[1px] transition-all"
            title="Change icon"
          >
            <PageIcon name={page.icon} className="h-6 w-6" />
          </button>

          {!page.coverImage && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCoverMenuOpen((v) => !v);
                setIconMenuOpen(false);
              }}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Add cover
            </Button>
          )}

          {iconMenuOpen && (
            <div className="absolute left-0 top-14 z-30 widget-card p-2.5 flex flex-wrap gap-1.5 max-w-xs">
              {PAGE_ICON_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    autosave.queueSave({ icon: key });
                    queryClient.setQueryData(["page", id], { ...page, icon: key });
                    setIconMenuOpen(false);
                  }}
                  className={[
                    "p-2 rounded-xl border transition-colors",
                    page.icon === key
                      ? "bg-[var(--bg-ink)] text-[var(--text-inverse)] border-[var(--border-ink)]"
                      : "border-[var(--border-subtle)] hover:bg-[var(--bg-surface-muted)]",
                  ].join(" ")}
                >
                  <PageIcon name={key} className="h-4 w-4" />
                </button>
              ))}
            </div>
          )}

          {coverMenuOpen && (
            <div className="absolute left-0 top-14 z-30 widget-card p-3 space-y-2 w-72">
              <p className="micro-label">Choose cover</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(COVER_PRESETS).map(([presetKey, css]) => (
                  <button
                    key={presetKey}
                    type="button"
                    onClick={() => {
                      autosave.queueSave({ coverImage: presetKey });
                      queryClient.setQueryData(["page", id], {
                        ...page,
                        coverImage: presetKey,
                      });
                      setCoverMenuOpen(false);
                    }}
                    className="h-14 rounded-xl border-[1.5px] border-[var(--border-ink)] hover:scale-[1.02] transition-transform"
                    style={{ background: css }}
                    aria-label={presetKey}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Editable page title */}
        <input
          type="text"
          value={title}
          onChange={(e) => {
            const next = e.target.value;
            setTitle(next);
            autosave.queueSave({ title: next });
          }}
          placeholder="Untitled"
          className="w-full bg-transparent text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
        />

        {/* Subtle metadata */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider border-b border-[var(--border-subtle)] pb-4">
          <span>Updated {formatRelativeDate(page.updatedAt)}</span>
          <span>·</span>
          <span>v{page.version}</span>
        </div>

        {/* Flagship Tiptap Block Editor */}
        <RichTextEditor
          pageId={page._id}
          initialContent={page.content}
          onChangeJson={(json) => autosave.queueSave({ content: json })}
        />
      </div>
    </div>
  );
}
