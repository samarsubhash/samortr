import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CornerDownLeft, Search, Star, X } from "lucide-react";
import { searchPagesApi } from "@/api/search.api";
import { PageIcon } from "@/components/pages/PageIcon";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { formatRelativeDate } from "@/utils/date";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setDebouncedQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const { data: results = [], isFetching } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => searchPagesApi(debouncedQuery),
    enabled: open,
  });

  useEffect(() => {
    setActiveIndex(0);
  }, [results.length]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === "Enter" && results[activeIndex]) {
        e.preventDefault();
        navigate(`/pages/${results[activeIndex]._id}`);
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, results, activeIndex, navigate, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search workspace"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 widget-card w-full max-w-xl overflow-hidden">
        {/* Search input header */}
        <div className="flex items-center gap-3 border-b-[1.5px] border-[var(--border-subtle)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages and content..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
          />
          {isFetching && <LoadingSpinner size="sm" />}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          <div className="px-2.5 py-1 micro-label">
            {debouncedQuery.trim() ? "Search Results" : "Recent Pages"}
          </div>

          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-[var(--text-muted)]">
              No pages found for &ldquo;{debouncedQuery}&rdquo;.
            </p>
          ) : (
            results.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item._id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    navigate(`/pages/${item._id}`);
                    onClose();
                  }}
                  className={[
                    "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                    isActive
                      ? "bg-[var(--bg-ink)] text-[var(--text-inverse)]"
                      : "hover:bg-[var(--bg-surface-muted)]",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                      isActive
                        ? "border-current/30 bg-white/10"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]",
                    ].join(" ")}
                  >
                    <PageIcon name={item.icon} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-medium truncate">
                      {item.title || "Untitled"}
                      {item.isFavorite && (
                        <Star className="h-3 w-3 fill-current text-[var(--warning)] shrink-0" />
                      )}
                    </span>
                    <span
                      className={[
                        "block text-[11px] truncate",
                        isActive ? "opacity-75" : "text-[var(--text-muted)]",
                      ].join(" ")}
                    >
                      {item.plainText || `Edited ${formatRelativeDate(item.updatedAt)}`}
                    </span>
                  </span>
                  {isActive && <CornerDownLeft className="h-3.5 w-3.5 opacity-75 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
