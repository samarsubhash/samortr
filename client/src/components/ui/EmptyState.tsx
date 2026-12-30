import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-[var(--radius-xl)] border-[1.5px] border-dashed border-[var(--border-stone)] bg-[var(--bg-surface-muted)]/60 p-8 text-center flex flex-col items-center justify-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] shadow-[var(--shadow-card-sm)] text-[var(--text-primary)]">
        {icon}
      </div>
      <div className="space-y-1 max-w-sm">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
