import React from "react";
import { CheckCircle2, Calendar, Route } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { Card, EmptyState, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function DriverHistoryPage() {
  const { t } = useTranslation();
  const history = useAppStore((s) => s.driverHistory);

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          variant="navy"
          title={t("driver.history")}
          subtitle={`${history.length} Completed Trips`}
        />

        <div className="flex-1 space-y-3 px-4 py-4">
          {history.length === 0 && <EmptyState title="No completed trips yet" />}

          {history.map((trip) => (
            <Card key={trip.id} padding="sm" className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                    <Calendar className="h-3.5 w-3.5" />
                    {trip.date} · {trip.busCode}
                  </span>
                  <h3 className="mt-0.5 text-sm font-extrabold text-ink">
                    {trip.route}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-pill bg-success-soft px-2.5 py-1 text-[11px] font-bold text-success">
                  <CheckCircle2 className="h-3 w-3" />
                  {trip.status}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-line/60 pt-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Route className="h-3.5 w-3.5 text-primary" />
                  {trip.distanceKm} km · {trip.duration}
                </span>
                <span className="font-semibold text-ink">
                  {trip.passengersCount} passengers
                </span>
              </div>
            </Card>
          ))}
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
