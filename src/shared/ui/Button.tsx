import React from "react";
import clsx from "clsx";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "outline" | "ghost" | "white";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      className,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-primary text-white shadow-seat hover:bg-primary-dark active:scale-[0.99] disabled:bg-booked disabled:text-booked-text disabled:shadow-none",
      secondary:
        "bg-primary-soft text-primary hover:bg-primary/15 active:scale-[0.99] disabled:opacity-50",
      danger:
        "bg-danger text-white shadow-sm hover:bg-danger-dark active:scale-[0.99] disabled:opacity-50",
      outline:
        "border border-line bg-surface text-ink hover:bg-surface-subtle active:scale-[0.99] disabled:opacity-50",
      ghost:
        "bg-transparent text-ink hover:bg-primary-soft/60 active:scale-[0.99] disabled:opacity-50",
      white:
        "bg-surface text-primary shadow-card hover:bg-surface-subtle active:scale-[0.99] disabled:opacity-50",
    };

    const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "min-h-[44px] px-3.5 text-xs font-semibold rounded-[12px]",
      md: "min-h-[48px] px-5 text-sm font-semibold rounded-btn",
      lg: "min-h-[52px] px-6 text-base font-bold rounded-btn",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={clsx(
          "inline-flex items-center justify-center gap-2 transition-all duration-150 select-none",
          "disabled:cursor-not-allowed",
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";
