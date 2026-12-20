import React from "react";
import { NavLink } from "react-router-dom";
import clsx from "clsx";

export interface BottomNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export interface BottomNavProps {
  items: BottomNavItem[];
  variant?: "passenger" | "driver";
}

export function BottomNav({ items, variant = "passenger" }: BottomNavProps) {
  return (
    <nav
      aria-label={variant === "driver" ? "Driver navigation" : "Passenger navigation"}
      className="sticky bottom-0 z-30 border-t border-line bg-surface/95 px-2 pb-2 pt-1.5 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 gap-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                "relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[14px] px-1 py-1 text-[11px] font-semibold transition-colors",
                isActive
                  ? variant === "driver"
                    ? "bg-navy/10 text-ink dark:bg-primary/20 dark:text-primary-light"
                    : "bg-primary-soft text-primary"
                  : "text-muted hover:text-ink"
              )
            }
          >
            <span className="relative">
              {item.icon}
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  aria-label={`${item.badge} unread`}
                  className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white"
                >
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              )}
            </span>
            <span className="truncate max-w-full">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
