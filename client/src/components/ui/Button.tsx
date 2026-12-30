import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--bg-ink)] text-[var(--text-inverse)] border-[var(--border-ink)] shadow-[var(--shadow-card-sm)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[var(--shadow-card)] active:translate-x-[1px] active:translate-y-[1.5px] active:shadow-none",
  secondary:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-ink)] shadow-[var(--shadow-card-sm)] hover:bg-[var(--bg-surface-muted)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[var(--shadow-card)] active:translate-x-[1px] active:translate-y-[1.5px] active:shadow-none",
  ghost:
    "bg-transparent text-[var(--text-secondary)] border-transparent shadow-none hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]",
  danger:
    "bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)] shadow-[1.5px_2px_0px_var(--danger)] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[1px] active:translate-y-[1.5px] active:shadow-none",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-sm gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  pill = true,
  className = "",
  type = "button",
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        "inline-flex items-center justify-center font-medium border-[1.5px] select-none transition-all duration-150",
        pill ? "rounded-full" : "rounded-[var(--radius-md)]",
        variantClasses[variant],
        sizeClasses[size],
        disabled ? "opacity-50 pointer-events-none" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
