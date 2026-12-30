interface GaugeBarProps {
  value: number;
  max?: number;
  label?: string;
  sublabel?: string;
  height?: "sm" | "md";
}

export function GaugeBar({
  value,
  max = 100,
  label,
  sublabel,
  height = "md",
}: GaugeBarProps) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div className="w-full space-y-2">
      {(label || sublabel) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && <span className="font-medium text-[var(--text-primary)]">{label}</span>}
          {sublabel && (
            <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
              {sublabel}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={[
          "w-full rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] overflow-hidden p-[2px]",
          height === "sm" ? "h-4" : "h-5",
        ].join(" ")}
      >
        <div
          className="h-full rounded-full bg-[var(--bg-ink)] transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
