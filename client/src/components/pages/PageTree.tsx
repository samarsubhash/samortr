import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { ChevronRight, Plus, Star, Trash2 } from "lucide-react";
import type { Page } from "@/types";
import { PageIcon } from "./PageIcon";

interface PageTreeProps {
  pages: Page[];
  onCreateSubpage: (parentId: string) => void;
  onToggleFavorite: (pageId: string) => void;
  onTrashPage: (pageId: string) => void;
}

interface TreeNode extends Page {
  children: TreeNode[];
}

function buildTree(pages: Page[]): TreeNode[] {
  const map = new Map<string, TreeNode>();
  for (const p of pages) {
    map.set(p._id, { ...p, children: [] });
  }

  const roots: TreeNode[] = [];
  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId) && node.parentId !== node._id) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => a.title.localeCompare(b.title));
    for (const n of nodes) sortNodes(n.children);
  };
  sortNodes(roots);
  return roots;
}

export function PageTree({
  pages,
  onCreateSubpage,
  onToggleFavorite,
  onTrashPage,
}: PageTreeProps) {
  const tree = useMemo(() => buildTree(pages), [pages]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (tree.length === 0) {
    return (
      <p className="px-3 py-2 text-xs text-[var(--text-muted)]">
        No pages yet. Create your first doc.
      </p>
    );
  }

  const renderNodes = (nodes: TreeNode[], depth = 0) =>
    nodes.map((node) => {
      const hasChildren = node.children.length > 0;
      const isOpen = Boolean(expanded[node._id]);

      return (
        <div key={node._id}>
          <div
            className="group flex items-center gap-1 rounded-[var(--radius-md)] pr-1 transition-colors hover:bg-[var(--bg-surface)]"
            style={{ paddingLeft: `${depth * 14 + 4}px` }}
          >
            <button
              type="button"
              onClick={() => toggleExpand(node._id)}
              aria-label={isOpen ? "Collapse page" : "Expand page"}
              className={[
                "flex h-6 w-5 shrink-0 items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]",
                hasChildren ? "opacity-100" : "opacity-0 pointer-events-none",
              ].join(" ")}
            >
              <ChevronRight
                className={[
                  "h-3.5 w-3.5 transition-transform duration-150",
                  isOpen ? "rotate-90" : "",
                ].join(" ")}
              />
            </button>

            <NavLink
              to={`/pages/${node._id}`}
              className={({ isActive }) =>
                [
                  "flex flex-1 min-w-0 items-center gap-2 py-1.5 px-1.5 rounded-[var(--radius-sm)] text-[13px] transition-colors",
                  isActive
                    ? "bg-[var(--bg-ink)] text-[var(--text-inverse)] font-medium"
                    : "text-[var(--text-primary)] hover:text-[var(--text-primary)]",
                ].join(" ")
              }
            >
              <PageIcon name={node.icon} className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{node.title || "Untitled"}</span>
            </NavLink>

            <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleFavorite(node._id)}
                title={node.isFavorite ? "Unfavorite" : "Favorite"}
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <Star
                  className={[
                    "h-3 w-3",
                    node.isFavorite ? "fill-current text-[var(--warning)]" : "",
                  ].join(" ")}
                />
              </button>
              <button
                type="button"
                onClick={() => onCreateSubpage(node._id)}
                title="Add subpage"
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <Plus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onTrashPage(node._id)}
                title="Move to trash"
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          {hasChildren && isOpen && (
            <div className="mt-0.5">{renderNodes(node.children, depth + 1)}</div>
          )}
        </div>
      );
    });

  return <div className="space-y-0.5">{renderNodes(tree)}</div>;
}
