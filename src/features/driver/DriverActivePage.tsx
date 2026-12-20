import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Square, Gauge, MapPin } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { Button, Card, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

function formatElapsed(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

export function DriverActivePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const driver = useAppStore((s) => s.driverProfile);
  const buses = useAppStore((s) => s.buses);
  const startedAt = useAppStore((s) => s.driverTripStartedAt);
  const endDriverTrip = useAppStore((s) => s.endDriverTrip);
  const addToast = useAppStore((s) => s.addToast);

  const bus = buses.find((b) => b.id === driver.assignedBusId) ?? buses[0];

  const [elapsed, setElapsed] = useState<number>(() =>
    startedAt ? Math.max(1, Math.floor((Date.now() - startedAt) / 1000)) : 2732
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleEndTrip = () => {
    endDriverTrip(elapsed);
    addToast("Trip completed and logged to Trip History!", "success");
    navigate("/driver/history");
  };

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          variant="navy"
          title={t("driver.activeTrip")}
          subtitle={driver.assignedBusCode}
        />

        <div className="flex-1 space-y-4 px-4 py-5">
          <Card className="py-7 text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-success-soft px-3 py-1 text-xs font-bold text-success">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              {t("driver.tripInProgress")}
            </span>

            <div
              className="pt-2 text-4xl font-extrabold tabular-nums tracking-tight text-ink"
              aria-live="off"
            >
              {formatElapsed(elapsed)}
            </div>
            <p className="text-xs font-medium text-muted">{driver.route}</p>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card padding="sm">
              <p className="text-[11px] font-semibold text-muted">Current Speed</p>
              <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-primary">
                <Gauge className="h-4 w-4" />
                {bus.speedKmh} km/h
              </p>
            </Card>
            <Card padding="sm">
              <p className="text-[11px] font-semibold text-muted">Next Stop</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <MapPin className="h-4 w-4 text-primary" />
                {bus.nextStop}
              </p>
            </Card>
          </div>

          <Button
            size="lg"
            variant="danger"
            fullWidth
            leftIcon={<Square className="h-4 w-4 fill-current" />}
            onClick={handleEndTrip}
          >
            {t("driver.endTrip")}
          </Button>
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
