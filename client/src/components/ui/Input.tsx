import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, rightSlot, className = "", id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block micro-label text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}
        <div
          className={[
            "flex items-center h-11 rounded-[var(--radius-md)] border-[1.5px] bg-[var(--bg-surface)] px-3 gap-2 transition-all duration-150",
            error
              ? "border-[var(--danger)] shadow-[1.5px_2px_0px_var(--danger)]"
              : "border-[var(--border-ink)] focus-within:shadow-[var(--shadow-card-sm)]",
          ].join(" ")}
        >
          {leftIcon && (
            <span className="text-[var(--text-muted)] shrink-0">{leftIcon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={[
              "w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none",
              className,
            ]
              .filter(Boolean)
              .join(" ")}
            aria-invalid={Boolean(error)}
            {...props}
          />
          {rightSlot && <span className="shrink-0">{rightSlot}</span>}
        </div>
        {error && (
          <p role="alert" className="text-xs font-medium text-[var(--danger)]">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
