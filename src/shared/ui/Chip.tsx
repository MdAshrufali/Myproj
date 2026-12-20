import React from "react";
import clsx from "clsx";
import { X } from "lucide-react";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "soft" | "success" | "danger" | "warning" | "ladies" | "neutral";
  selected?: boolean;
  onRemove?: () => void;
  icon?: React.ReactNode;
}

export function Chip({
  variant = "soft",
  selected = false,
  onRemove,
  icon,
  children,
  className,
  onClick,
  ...props
}: ChipProps) {
  const styles: Record<NonNullable<ChipProps["variant"]>, string> = {
    primary: "bg-primary text-white border-transparent shadow-sm",
    soft: "bg-primary-soft text-primary border-primary/20",
    success: "bg-success-soft text-success border-success/25",
    danger: "bg-danger-soft text-danger border-danger/25",
    warning: "bg-warning-soft text-warning border-warning/25",
    ladies: "bg-ladies text-ladies-text border-ladies-border/40",
    neutral: "bg-surface-subtle text-muted border-line",
  };

  const interactive = Boolean(onClick || onRemove);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive && !props.disabled}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-semibold transition-all",
        interactive ? "min-h-[36px] hover:opacity-90 active:scale-[0.98]" : "cursor-default",
        selected ? "bg-primary text-white border-transparent shadow-sm" : styles[variant],
        className
      )}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {onRemove && (
        <span
          role="button"
          tabIndex={0}
          aria-label="Remove"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              onRemove();
            }
          }}
          className="ml-0.5 rounded-full p-0.5 hover:bg-black/10"
        >
          <X className="h-3 w-3" />
        </span>
      )}
    </button>
  );
}
