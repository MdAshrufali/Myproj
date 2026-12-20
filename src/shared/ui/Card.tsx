import React from "react";
import clsx from "clsx";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
}

export function Card({
  padding = "md",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  const paddings = {
    none: "p-0",
    sm: "p-3.5",
    md: "p-4",
    lg: "p-5",
  };

  return (
    <div
      className={clsx(
        "rounded-card bg-surface border border-line/70 shadow-card transition-all duration-150",
        paddings[padding],
        interactive &&
          "cursor-pointer hover:border-primary/40 hover:-translate-y-0.5 active:translate-y-0",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
