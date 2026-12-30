import { useEffect, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  CheckSquare,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Minus,
  Quote,
  Type,
} from "lucide-react";

export interface SlashCommandItem {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  icon: typeof Type;
  action: (editor: Editor) => void;
}

export const SLASH_COMMANDS: SlashCommandItem[] = [
  {
    id: "paragraph",
    title: "Text",
    description: "Plain body paragraph",
    keywords: ["p", "text", "paragraph"],
    icon: Type,
    action: (editor) => editor.chain().focus().setParagraph().run(),
  },
  {
    id: "h1",
    title: "Heading 1",
    description: "Large section heading",
    keywords: ["h1", "heading", "title"],
    icon: Heading1,
    action: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    id: "h2",
    title: "Heading 2",
    description: "Medium section heading",
    keywords: ["h2", "heading", "subtitle"],
    icon: Heading2,
    action: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    id: "h3",
    title: "Heading 3",
    description: "Small subsection heading",
    keywords: ["h3", "heading"],
    icon: Heading3,
    action: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    id: "bullet",
    title: "Bullet list",
    description: "Simple unordered list",
    keywords: ["ul", "bullet", "list"],
    icon: List,
    action: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    id: "ordered",
    title: "Numbered list",
    description: "Ordered list with numbers",
    keywords: ["ol", "number", "list"],
    icon: ListOrdered,
    action: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    id: "checklist",
    title: "Checklist",
    description: "Interactive task checkboxes",
    keywords: ["todo", "check", "task"],
    icon: CheckSquare,
    action: (editor) => editor.chain().focus().toggleTaskList().run(),
  },
  {
    id: "quote",
    title: "Quote",
    description: "Highlighted blockquote",
    keywords: ["quote", "blockquote"],
    icon: Quote,
    action: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    id: "code",
    title: "Code block",
    description: "Monospace code snippet",
    keywords: ["code", "pre", "snippet"],
    icon: Code2,
    action: (editor) => editor.chain().focus().toggleCodeBlock().run(),
  },
  {
    id: "divider",
    title: "Divider",
    description: "Horizontal section rule",
    keywords: ["hr", "line", "divider"],
    icon: Minus,
    action: (editor) => editor.chain().focus().setHorizontalRule().run(),
  },
];

interface SlashCommandMenuProps {
  query: string;
  onSelect: (item: SlashCommandItem) => void;
  onClose: () => void;
}

export function SlashCommandMenu({
  query,
  onSelect,
  onClose,
}: SlashCommandMenuProps) {
  const normalized = query.trim().toLowerCase();
  const filtered = SLASH_COMMANDS.filter((item) => {
    if (!normalized) return true;
    return (
      item.title.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized) ||
      item.keywords.some((k) => k.includes(normalized))
    );
  });

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [normalized]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        onSelect(filtered[activeIndex]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [activeIndex, filtered, onSelect, onClose]);

  return (
    <div
      role="listbox"
      aria-label="Insert block"
      className="widget-card w-72 max-h-80 overflow-y-auto p-1.5 z-40"
    >
      <div className="px-2.5 py-1.5 micro-label">Insert block</div>
      {filtered.length === 0 ? (
        <p className="px-2.5 py-3 text-xs text-[var(--text-muted)]">
          No blocks matching &ldquo;{query}&rdquo;
        </p>
      ) : (
        filtered.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={isActive}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => onSelect(item)}
              className={[
                "w-full flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors",
                isActive
                  ? "bg-[var(--bg-ink)] text-[var(--text-inverse)]"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]",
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
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold leading-tight">
                  {item.title}
                </span>
                <span
                  className={[
                    "block text-[11px] truncate mt-0.5",
                    isActive ? "opacity-75" : "text-[var(--text-muted)]",
                  ].join(" ")}
                >
                  {item.description}
                </span>
              </span>
            </button>
          );
        })
      )}
    </div>
  );
}
