import React from "react";
import { Check, AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import clsx from "clsx";
import { Button } from "./Button";

export function BrandWordmark({
  size = "md",
  darkSurface = true,
}: {
  size?: "sm" | "md" | "lg";
  darkSurface?: boolean;
}) {
  const sizes = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-3xl",
  };
  return (
    <span className={clsx("inline-flex items-baseline gap-1 font-extrabold tracking-tight", sizes[size])}>
      <span className={darkSurface ? "text-white" : "text-ink"}>Smart</span>
      <span className="text-accent-yellow">APSRTC</span>
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={clsx("animate-pulse rounded-[14px] bg-line/70", className)}
    />
  );
}

export function BusListSkeleton() {
  return (
    <div className="space-y-3" aria-label="Loading buses">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-card border border-line/60 bg-surface p-4 shadow-card space-y-3"
        >
          <div className="flex justify-between gap-3">
            <div className="flex gap-3">
              <Skeleton className="h-11 w-11" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-40" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-12" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-surface/70 px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      {description && <p className="mt-1 text-xs text-muted max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load data",
  description = "Please check your connection and try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-card border border-danger/30 bg-danger-soft/40 px-6 py-8 text-center"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      <p className="mt-1 text-xs text-muted max-w-xs">{description}</p>
      {onRetry && (
        <Button
          size="sm"
          variant="primary"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          className="mt-4"
        >
          Retry
        </Button>
      )}
    </div>
  );
}

export function PageTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={clsx("animate-page-enter", className)}>{children}</div>;
}

export function SuccessCheckmark() {
  return (
    <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
      <span className="absolute inset-0 rounded-full bg-success/20 animate-pulse-ring" />
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success text-white shadow-lg animate-check-pop">
        <Check className="h-9 w-9 stroke-[3]" aria-hidden="true" />
      </div>
    </div>
  );
}

/** Deterministic SVG QR matrix generated from ticket string (PNR) */
export function QrCode({ value, size = 148 }: { value: string; size?: number }) {
  const gridSize = 21;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= gridSize - 7;
    const inBottomLeft = r >= gridSize - 7 && c < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderFilled = (r: number, c: number) => {
    const lr = r >= gridSize - 7 ? r - (gridSize - 7) : r;
    const lc = c >= gridSize - 7 ? c - (gridSize - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (isFinder(r, c)) {
        if (finderFilled(r, c)) cells.push({ r, c });
      } else {
        const bitHash = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
        if (bitHash % 2 === 0 || (r === 6 && c % 2 === 0) || (c === 6 && r % 2 === 0)) {
          cells.push({ r, c });
        }
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${gridSize} ${gridSize}`}
      role="img"
      aria-label={`QR Code for PNR ${value}`}
      className="rounded-[14px] border border-line bg-white p-2.5 shadow-sm"
    >
      <rect width={gridSize} height={gridSize} className="fill-white" />
      {cells.map((cell) => (
        <rect
          key={`${cell.r}-${cell.c}`}
          x={cell.c}
          y={cell.r}
          width={0.92}
          height={0.92}
          rx={0.12}
          className="fill-navy"
        />
      ))}
    </svg>
  );
}
