import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Ticket, Calendar, CheckCircle2, Clock, XCircle } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import {
  Button,
  Card,
  EmptyState,
  Header,
  PageTransition,
  Sheet,
} from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { api } from "../../shared/api/client";
import { Booking, BookingStatus } from "../../shared/types";
import { useTranslation } from "../../i18n";
import clsx from "clsx";

export function TicketsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const bookings = useAppStore((s) => s.bookings);
  const addToast = useAppStore((s) => s.addToast);

  const [tab, setTab] = useState<BookingStatus>("Upcoming");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const filtered = bookings.filter((b) => b.status === tab);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    await api.cancelBooking(cancelTarget.pnr);
    addToast(`Booking ${cancelTarget.pnr} moved to Cancelled`, "info");
    setCancelTarget(null);
  };

  const tabs: Array<{ id: BookingStatus; label: string }> = [
    { id: "Upcoming", label: t("tickets.upcoming") },
    { id: "Past", label: t("tickets.past") },
    { id: "Cancelled", label: t("tickets.cancelled") },
  ];

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header title={t("tickets.title")} />

        {/* Tabs */}
        <div className="border-b border-line bg-surface px-4 py-2.5">
          <div className="grid grid-cols-3 gap-1.5 rounded-[14px] bg-surface-subtle p-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={clsx(
                  "min-h-[38px] rounded-[11px] text-xs font-bold transition",
                  tab === item.id
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted hover:text-ink"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-3 px-4 py-4">
          {filtered.length === 0 && (
            <EmptyState
              icon={<Ticket className="h-6 w-6" />}
              title={`No ${tab.toLowerCase()} bookings`}
              description="Book any APSRTC bus without logging in — your tickets appear here automatically."
              action={
                <Button size="sm" onClick={() => navigate("/buses")}>
                  Search Buses
                </Button>
              }
            />
          )}

          {filtered.map((booking) => (
            <Card key={booking.pnr} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold tracking-wide text-primary">
                    {booking.pnr}
                  </span>
                  <h3 className="text-sm font-extrabold text-ink">
                    {booking.from} → {booking.to}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <Calendar className="h-3.5 w-3.5" />
                    {booking.date} · {booking.departureTime}
                  </p>
                </div>

                <span
                  className={clsx(
                    "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] font-bold",
                    booking.status === "Upcoming" && "bg-success-soft text-success",
                    booking.status === "Past" && "bg-surface-subtle text-muted",
                    booking.status === "Cancelled" && "bg-danger-soft text-danger"
                  )}
                >
                  {booking.status === "Upcoming" && <CheckCircle2 className="h-3 w-3" />}
                  {booking.status === "Past" && <Clock className="h-3 w-3" />}
                  {booking.status === "Cancelled" && <XCircle className="h-3 w-3" />}
                  <span>
                    {booking.status === "Upcoming" ? "Confirmed" : booking.status}
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-muted border-t border-line/60 pt-2">
                <span>
                  {booking.busName} · Seats {booking.seats.join(", ")}
                </span>
                <span className="font-extrabold text-ink">₹{booking.totalFare}</span>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  fullWidth
                  onClick={() => navigate(`/tickets/${booking.pnr}`)}
                >
                  {t("tickets.viewTicket")}
                </Button>

                {booking.status === "Upcoming" && (
                  <Button
                    size="sm"
                    variant="outline"
                    fullWidth
                    onClick={() => setCancelTarget(booking)}
                    className="text-danger border-danger/30 hover:bg-danger-soft/50"
                  >
                    {t("tickets.cancel")}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>

        <Sheet
          open={cancelTarget !== null}
          onClose={() => setCancelTarget(null)}
          title={t("tickets.confirmCancelTitle")}
        >
          <p className="text-sm text-muted">{t("tickets.confirmCancelDesc")}</p>
          <div className="mt-5 flex gap-2.5">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setCancelTarget(null)}
            >
              {t("common.close")}
            </Button>
            <Button variant="danger" fullWidth onClick={handleConfirmCancel}>
              {t("tickets.cancel")}
            </Button>
          </div>
        </Sheet>
      </PageTransition>
    </PassengerLayout>
  );
}
