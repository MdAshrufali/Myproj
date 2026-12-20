import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Bus, MapPin, Navigation, User, XCircle } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Header,
  PageTransition,
  QrCode,
  Sheet,
} from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { api } from "../../shared/api/client";
import { useTranslation } from "../../i18n";

export function TicketDetailPage() {
  const { pnr } = useParams<{ pnr: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const bookings = useAppStore((s) => s.bookings);
  const addToast = useAppStore((s) => s.addToast);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const booking = bookings.find((b) => b.pnr === pnr);

  if (!booking) {
    return (
      <PassengerLayout>
        <Header title="Ticket" />
        <div className="p-4">
          <EmptyState
            title="Ticket not found"
            description="No booking matches this PNR."
            action={
              <Button size="sm" onClick={() => navigate("/tickets")}>
                My Bookings
              </Button>
            }
          />
        </div>
      </PassengerLayout>
    );
  }

  const handleCancel = async () => {
    await api.cancelBooking(booking.pnr);
    setConfirmCancel(false);
    addToast(`Booking ${booking.pnr} cancelled`, "info");
  };

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          title="E-Ticket"
          subtitle={`PNR: ${booking.pnr}`}
          onBack={() => navigate("/tickets")}
        />

        <div className="flex-1 space-y-4 px-4 py-4">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted">
                  {booking.busName} · {booking.busCode}
                </p>
                <h2 className="text-lg font-extrabold text-ink">
                  {booking.from} → {booking.to}
                </h2>
              </div>
              <Chip
                variant={
                  booking.status === "Upcoming"
                    ? "success"
                    : booking.status === "Cancelled"
                    ? "danger"
                    : "neutral"
                }
              >
                {booking.status}
              </Chip>
            </div>

            <div className="flex justify-center py-2">
              <QrCode value={booking.pnr} size={154} />
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-[14px] bg-surface-subtle p-3 text-xs border border-line/60">
              <div>
                <p className="text-muted">Date & Departure</p>
                <p className="font-bold text-ink">
                  {booking.date} · {booking.departureTime}
                </p>
              </div>
              <div>
                <p className="text-muted">Boarding Stop</p>
                <p className="font-bold text-ink inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {booking.boardingStop}
                </p>
              </div>
              <div>
                <p className="text-muted">Seats</p>
                <p className="font-bold text-primary">{booking.seats.join(", ")}</p>
              </div>
              <div>
                <p className="text-muted">Fare Paid ({booking.paymentMethod})</p>
                <p className="font-bold text-ink">₹{booking.totalFare}</p>
              </div>
            </div>

            <div className="space-y-2 border-t border-dashed border-line pt-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-muted">
                Passengers
              </h3>
              {booking.passengers.map((p) => (
                <div
                  key={p.seatNumber}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <User className="h-3.5 w-3.5 text-primary" />
                    {p.name} ({p.age}, {p.gender})
                  </span>
                  <span className="font-bold text-primary">Seat {p.seatNumber}</span>
                </div>
              ))}
            </div>
          </Card>

          {booking.status === "Upcoming" && (
            <div className="space-y-2.5">
              <Button
                fullWidth
                leftIcon={<Navigation className="h-4 w-4" />}
                onClick={() => navigate(`/track/${booking.pnr}`)}
              >
                Track Bus Live
              </Button>
              <Button
                variant="outline"
                fullWidth
                leftIcon={<XCircle className="h-4 w-4 text-danger" />}
                onClick={() => setConfirmCancel(true)}
              >
                {t("tickets.cancel")}
              </Button>
            </div>
          )}

          {booking.status !== "Upcoming" && (
            <Button
              variant="outline"
              fullWidth
              leftIcon={<Bus className="h-4 w-4" />}
              onClick={() => navigate("/buses")}
            >
              Book Another Bus
            </Button>
          )}
        </div>

        <Sheet
          open={confirmCancel}
          onClose={() => setConfirmCancel(false)}
          title={t("tickets.confirmCancelTitle")}
        >
          <p className="text-sm text-muted">{t("tickets.confirmCancelDesc")}</p>
          <div className="mt-5 flex gap-2.5">
            <Button
              variant="outline"
              fullWidth
              onClick={() => setConfirmCancel(false)}
            >
              {t("common.close")}
            </Button>
            <Button variant="danger" fullWidth onClick={handleCancel}>
              {t("tickets.cancel")}
            </Button>
          </div>
        </Sheet>
      </PageTransition>
    </PassengerLayout>
  );
}
