import React from "react";
import { Gauge, Compass } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { Card, Header, MapView, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { ROUTE_CORRIDOR_POINTS } from "../../shared/api/fixtures";
import { useTranslation } from "../../i18n";

export function DriverGpsPage() {
  const { t } = useTranslation();
  const driver = useAppStore((s) => s.driverProfile);
  const buses = useAppStore((s) => s.buses);
  const bus = buses.find((b) => b.id === driver.assignedBusId) ?? buses[0];

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          variant="navy"
          title={t("driver.gpsTracking")}
          subtitle={`${driver.assignedBusCode} · ${driver.route}`}
        />

        <div className="flex-1 space-y-4 px-4 py-4">
          <MapView
            markers={[
              {
                id: bus.id,
                label: driver.assignedBusCode,
                sublabel: `${bus.speedKmh} km/h · Heading South-East`,
                lat: bus.lat,
                lng: bus.lng,
                type: "bus",
                status: bus.status,
              },
            ]}
            routePoints={ROUTE_CORRIDOR_POINTS}
            selectedMarkerId={bus.id}
            heightClass="h-[310px]"
          />

          <div className="grid grid-cols-2 gap-3">
            <Card padding="sm">
              <p className="text-[11px] font-semibold text-muted">Speed</p>
              <p className="mt-1 flex items-center gap-1.5 text-xl font-extrabold text-primary">
                <Gauge className="h-5 w-5" />
                {bus.speedKmh} km/h
              </p>
            </Card>
            <Card padding="sm">
              <p className="text-[11px] font-semibold text-muted">Coordinates</p>
              <p className="mt-1 flex items-center gap-1 text-xs font-bold text-ink">
                <Compass className="h-4 w-4 text-primary" />
                {bus.lat.toFixed(3)}°N, {bus.lng.toFixed(3)}°E
              </p>
            </Card>
          </div>
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
