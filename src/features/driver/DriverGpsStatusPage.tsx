import React from "react";
import { Satellite, Wifi, CheckCircle2 } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { Card, Header, PageTransition } from "../../shared/ui";
import { useTranslation } from "../../i18n";

export function DriverGpsStatusPage() {
  const { t } = useTranslation();
  const bars = [1, 2, 3, 4, 5];

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header variant="navy" title={t("driver.gpsStatus")} subtitle="Telemetry Diagnostics" />

        <div className="flex-1 space-y-4 px-4 py-5">
          <Card className="py-7 text-center space-y-4">
            {/* Signal Strength Bars (matches Image 2 Driver screen 6) */}
            <div
              className="mx-auto flex items-end justify-center gap-2 h-20"
              aria-label="GPS Signal strength 4 of 5 bars"
            >
              {bars.map((bar) => (
                <div
                  key={bar}
                  style={{ height: `${bar * 15}px` }}
                  className={`w-4 rounded-t-[5px] ${
                    bar <= 4 ? "bg-success" : "bg-booked"
                  }`}
                />
              ))}
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-success-soft px-3 py-1 text-xs font-bold text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t("driver.gpsConnected")}
              </span>
              <p className="mt-2 text-lg font-extrabold text-ink">
                {t("driver.accuracy")}
              </p>
            </div>
          </Card>

          <Card className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-muted font-medium">
                <Satellite className="h-4 w-4 text-primary" />
                Satellites Locked
              </span>
              <span className="font-bold text-ink">11 / 12 GNSS</span>
            </div>
            <div className="flex items-center justify-between border-t border-line/60 pt-2.5">
              <span className="inline-flex items-center gap-2 text-muted font-medium">
                <Wifi className="h-4 w-4 text-primary" />
                Control Room Sync
              </span>
              <span className="font-bold text-success">Live · 42 ms</span>
            </div>
          </Card>
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
