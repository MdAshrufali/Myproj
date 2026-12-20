import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import clsx from "clsx";

export interface HeaderProps {
  title: string;
  subtitle?: string;
  variant?: "blue" | "navy" | "danger";
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  className?: string;
}

export function Header({
  title,
  subtitle,
  variant = "blue",
  showBack = true,
  onBack,
  rightAction,
  bottomSlot,
  className,
}: HeaderProps) {
  const navigate = useNavigate();

  const gradients = {
    blue: "bg-header-blue",
    navy: "bg-header-navy",
    danger: "bg-header-danger",
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className={clsx(
        "relative px-4 pt-4 pb-5 text-white",
        gradients[variant],
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="w-11 shrink-0">
          {showBack && (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-lg font-bold tracking-tight text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs font-medium text-white/80">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex w-11 shrink-0 justify-end">{rightAction}</div>
      </div>

      {bottomSlot && <div className="mt-3.5">{bottomSlot}</div>}
    </header>
  );
}
