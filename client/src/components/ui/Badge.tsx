import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "outline" | "ink" | "subtle" | "accent";
  className?: string;
}

const variantClasses = {
  outline:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[1.5px] border-[var(--border-ink)]",
  ink: "bg-[var(--bg-ink)] text-[var(--text-inverse)] border-[1.5px] border-[var(--border-ink)]",
  subtle:
    "bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[1.5px] border-[var(--border-subtle)]",
  accent:
    "bg-[var(--accent-soft)] text-[var(--accent)] border-[1.5px] border-[var(--accent)]",
};

export function Badge({ children, variant = "outline", className = "" }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium tracking-wide",
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
