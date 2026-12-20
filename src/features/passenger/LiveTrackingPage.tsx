import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Bot, ShieldAlert, Clock, MapPin } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { Button, Card, Header, MapView, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { ROUTE_CORRIDOR_POINTS } from "../../shared/api/fixtures";
import { useTranslation } from "../../i18n";

export function LiveTrackingPage() {
  const { pnr } = useParams<{ pnr: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const buses = useAppStore((s) => s.buses);
  const bookings = useAppStore((s) => s.bookings);

  const booking = pnr ? bookings.find((b) => b.pnr === pnr) : undefined;
  const trackedBus =
    buses.find((b) => b.id === booking?.busId) ??
    buses.find((b) => b.name === "Super Luxury") ??
    buses[0];

  const markers = [
    {
      id: "stop-start",
      label: trackedBus.from,
      lat: ROUTE_CORRIDOR_POINTS[0].lat,
      lng: ROUTE_CORRIDOR_POINTS[0].lng,
      type: "stop" as const,
    },
    {
      id: trackedBus.id,
      label: `${trackedBus.name} (${trackedBus.code})`,
      sublabel: `Speed: ${trackedBus.speedKmh} km/h · Next: ${trackedBus.nextStop}`,
      lat: trackedBus.lat,
      lng: trackedBus.lng,
      type: "bus" as const,
      status: trackedBus.status,
      etaMinutes: trackedBus.etaMinutes,
    },
    {
      id: "stop-end",
      label: trackedBus.to,
      lat: ROUTE_CORRIDOR_POINTS[ROUTE_CORRIDOR_POINTS.length - 1].lat,
      lng: ROUTE_CORRIDOR_POINTS[ROUTE_CORRIDOR_POINTS.length - 1].lng,
      type: "stop" as const,
    },
  ];

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          title={t("track.title")}
          subtitle={
            booking
              ? `PNR ${booking.pnr} · ${trackedBus.code}`
              : `${trackedBus.name} · ${trackedBus.code}`
          }
        />

        <div className="flex-1 space-y-4 px-4 py-4">
          {/* Interactive Map with "Arriving in X min" bubble */}
          <MapView
            markers={markers}
            routePoints={ROUTE_CORRIDOR_POINTS}
            selectedMarkerId={trackedBus.id}
            highlightBubble={t("track.arrivingIn", {
              min: trackedBus.etaMinutes,
            })}
            heightClass="h-[290px]"
          />

          {/* Next Stop & ETA Card */}
          <Card className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {t("track.nextStop")}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-extrabold text-ink">
                  <MapPin className="h-4 w-4 text-primary" />
                  {trackedBus.nextStop}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {t("track.eta")}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-extrabold text-primary">
                  <Clock className="h-4 w-4" />
                  {trackedBus.eta}
                </p>
              </div>
            </div>

            {/* Route Progress Line */}
            <div className="space-y-1.5 pt-1">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-primary-soft">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700"
                  style={{ width: `${trackedBus.progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-semibold text-muted">
                <span>
                  {t("track.start")}: {trackedBus.from}
                </span>
                <span className="text-primary font-bold">
                  {trackedBus.progressPct}%
                </span>
                <span>
                  {t("track.destination")}: {trackedBus.to}
                </span>
              </div>
            </div>
          </Card>

          {/* Actions to AI Assistant & Emergency */}
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              leftIcon={<Bot className="h-4 w-4" />}
              onClick={() => navigate("/assistant")}
            >
              {t("track.askAssistant")}
            </Button>
            <Button
              variant="danger"
              leftIcon={<ShieldAlert className="h-4 w-4" />}
              onClick={() => navigate("/emergency")}
            >
              {t("track.emergency")}
            </Button>
          </div>
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
