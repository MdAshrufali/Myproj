import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Radio } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { Button, Card, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import clsx from "clsx";

const REASONS = [
  "Engine / Mechanical Breakdown",
  "Medical Emergency on Board",
  "Highway Accident / Blockage",
  "Passenger Security Alert",
];

export function DriverSosPage() {
  const { t } = useTranslation();
  const driver = useAppStore((s) => s.driverProfile);
  const triggerSos = useAppStore((s) => s.triggerSos);
  const addToast = useAppStore((s) => s.addToast);

  const [reason, setReason] = useState(REASONS[0]);
  const [sent, setSent] = useState(false);

  const handleTrigger = () => {
    triggerSos({
      source: "Driver",
      sourceId: driver.id,
      busCode: driver.assignedBusCode,
      route: driver.route,
      reason,
      locationLabel: `${driver.nextStop} Approach`,
    });
    setSent(true);
    addToast("SOS Alert transmitted to Admin Control Room!", "error");
  };

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          variant="danger"
          title={t("driver.sos")}
          subtitle={`${driver.assignedBusCode} · Emergency Channel`}
        />

        <div className="flex-1 space-y-4 px-4 py-5">
          <Card className="py-6 text-center space-y-3">
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-danger/25 animate-pulse-ring" />
              <button
                type="button"
                onClick={handleTrigger}
                className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full bg-header-danger text-white shadow-xl transition active:scale-95"
              >
                {sent ? (
                  <CheckCircle2 className="h-8 w-8" />
                ) : (
                  <AlertTriangle className="h-8 w-8" />
                )}
                <span className="mt-1 text-base font-extrabold">SOS</span>
              </button>
            </div>
            <h2 className="text-base font-extrabold text-ink">
              {sent ? "SOS Alert Live on Admin Dashboard" : t("driver.sosAlert")}
            </h2>
            <p className="text-xs text-muted">
              Notifies APSRTC Control Room immediately with live GPS coordinates.
            </p>
          </Card>

          <Card className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              Incident Type
            </p>
            <div className="space-y-2">
              {REASONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(item)}
                  className={clsx(
                    "flex min-h-[44px] w-full items-center justify-between rounded-[12px] border px-3 text-left text-xs font-semibold transition",
                    reason === item
                      ? "border-danger bg-danger-soft/60 text-danger"
                      : "border-line bg-surface-subtle text-ink"
                  )}
                >
                  <span>{item}</span>
                  {reason === item && <Radio className="h-4 w-4 text-danger" />}
                </button>
              ))}
            </div>
          </Card>

          <Button variant="danger" size="lg" fullWidth onClick={handleTrigger}>
            {t("driver.sendSos")}
          </Button>
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
