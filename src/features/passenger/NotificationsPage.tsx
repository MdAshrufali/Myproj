import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Tag, ShieldAlert, CheckCheck } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { Button, Card, EmptyState, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import clsx from "clsx";

export function NotificationsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const notifications = useAppStore((s) => s.notifications);
  const markRead = useAppStore((s) => s.markNotificationRead);
  const markAllRead = useAppStore((s) => s.markAllNotificationsRead);

  const iconFor = (type: string) => {
    if (type === "delay") return <AlertCircle className="h-5 w-5 text-danger" />;
    if (type === "booking") return <CheckCircle2 className="h-5 w-5 text-success" />;
    if (type === "sos") return <ShieldAlert className="h-5 w-5 text-danger" />;
    return <Tag className="h-5 w-5 text-warning" />;
  };

  const bgFor = (type: string) => {
    if (type === "delay" || type === "sos") return "bg-danger-soft";
    if (type === "booking") return "bg-success-soft";
    return "bg-warning-soft";
  };

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          title={t("notifications.title")}
          rightAction={
            <button
              type="button"
              onClick={markAllRead}
              aria-label={t("notifications.markAllRead")}
              className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/15 text-white hover:bg-white/25"
            >
              <CheckCheck className="h-5 w-5" />
            </button>
          }
        />

        <div className="flex-1 space-y-3 px-4 py-4">
          <div className="flex justify-end">
            <Button size="sm" variant="ghost" onClick={markAllRead}>
              {t("notifications.markAllRead")}
            </Button>
          </div>

          {notifications.length === 0 && (
            <EmptyState title={t("notifications.empty")} />
          )}

          {notifications.map((item) => (
            <Card
              key={item.id}
              interactive
              padding="sm"
              onClick={() => {
                markRead(item.id);
                if (item.pnr) navigate(`/tickets/${item.pnr}`);
              }}
              className={clsx(
                "flex items-start gap-3",
                !item.read && "border-primary/40 bg-primary-soft/20"
              )}
            >
              <span
                className={clsx(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  bgFor(item.type)
                )}
              >
                {iconFor(item.type)}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink">{item.title}</h3>
                  {!item.read && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted">{item.message}</p>
                <span className="mt-1 block text-[10px] font-semibold text-muted">
                  {item.timeAgo}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
