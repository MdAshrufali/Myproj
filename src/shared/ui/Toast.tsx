import React from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import clsx from "clsx";

export interface ToastItem {
  id: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  const styles = {
    info: "bg-navy text-white border-primary/40",
    success: "bg-success text-white border-success",
    warning: "bg-warning text-white border-warning",
    error: "bg-danger text-white border-danger",
  };

  const icons = {
    info: <Info className="h-4 w-4 shrink-0" />,
    success: <CheckCircle2 className="h-4 w-4 shrink-0" />,
    warning: <AlertTriangle className="h-4 w-4 shrink-0" />,
    error: <AlertTriangle className="h-4 w-4 shrink-0" />,
  };

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-4 left-1/2 z-[70] flex w-[min(360px,calc(100vw-24px))] -translate-x-1/2 flex-col gap-2"
    >
      {toasts.map((toast) => {
        const type = toast.type ?? "info";
        return (
          <div
            key={toast.id}
            role="status"
            className={clsx(
              "pointer-events-auto flex items-center justify-between gap-2.5 rounded-[14px] border px-3.5 py-2.5 text-xs font-semibold shadow-lg animate-page-enter",
              styles[type]
            )}
          >
            <div className="flex items-center gap-2">
              {icons[type]}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 hover:bg-white/15"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
