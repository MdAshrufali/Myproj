import React, { useId } from "react";
import clsx from "clsx";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightSlot, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wide text-muted"
          >
            {label}
          </label>
        )}
        <div
          className={clsx(
            "flex min-h-[46px] items-center gap-2.5 rounded-[14px] border bg-surface px-3.5 transition-colors",
            error
              ? "border-danger focus-within:ring-2 focus-within:ring-danger/20"
              : "border-line focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15"
          )}
        >
          {leftIcon && (
            <span className="shrink-0 text-primary" aria-hidden="true">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={
              error ? errorId : hint ? hintId : undefined
            }
            className={clsx(
              "w-full bg-transparent py-2 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none",
              className
            )}
            {...props}
          />
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
        {error && (
          <p id={errorId} className="text-xs font-medium text-danger" role="alert">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={hintId} className="text-xs text-muted">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
