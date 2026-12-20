import React from "react";
import { useNavigate } from "react-router-dom";
import { Ticket, Calendar, MapPin } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import {
  Button,
  Card,
  Header,
  PageTransition,
  QrCode,
  SuccessCheckmark,
} from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function BookingConfirmedPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const bookings = useAppStore((s) => s.bookings);
  const lastConfirmedPnr = useAppStore((s) => s.lastConfirmedPnr);

  const booking =
    bookings.find((b) => b.pnr === lastConfirmedPnr) ?? bookings[0];

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header title="Smart APSRTC" showBack={false} />

        <div className="flex-1 space-y-4 px-4 py-5">
          <Card className="text-center space-y-4 py-6">
            <SuccessCheckmark />

            <div>
              <h1 className="text-xl font-extrabold text-ink">
                {t("confirmed.title")}
              </h1>
              <p className="mt-1 text-xs font-medium text-muted">
                {t("confirmed.subtitle")}
              </p>
            </div>

            {booking && (
              <>
                <div className="flex justify-center">
                  <QrCode value={booking.pnr} size={150} />
                </div>

                <div className="rounded-[14px] bg-primary-soft/70 px-4 py-2.5 inline-block">
                  <span className="text-xs font-semibold text-muted">
                    {t("confirmed.pnr")}:{" "}
                  </span>
                  <span className="text-sm font-extrabold tracking-wider text-primary">
                    {booking.pnr}
                  </span>
                </div>

                <div className="border-t border-dashed border-line pt-3 text-left text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {booking.from} → {booking.to}
                    </span>
                    <span className="font-extrabold text-primary">
                      ₹{booking.totalFare}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {booking.date} · {booking.departureTime}
                    </span>
                    <span>Seats: {booking.seats.join(", ")}</span>
                  </div>
                </div>
              </>
            )}
          </Card>

          <div className="space-y-2.5">
            {booking && (
              <Button
                size="lg"
                fullWidth
                leftIcon={<Ticket className="h-4 w-4" />}
                onClick={() => navigate(`/tickets/${booking.pnr}`)}
              >
                {t("confirmed.viewTicket")}
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              fullWidth
              onClick={() => navigate("/tickets")}
            >
              {t("confirmed.myBookings")}
            </Button>
          </div>
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
