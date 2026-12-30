export function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dim = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-5 w-5";
  return (
    <span
      role="status"
      aria-label="Loading"
      className={[
        "inline-block rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--bg-ink)] animate-spin",
        dim,
      ].join(" ")}
    />
  );
}
