import React from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Clock, Users, Play } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { Button, Card, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function DriverTripPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const driver = useAppStore((s) => s.driverProfile);
  const bookings = useAppStore((s) => s.bookings);
  const setDriverTripStage = useAppStore((s) => s.setDriverTripStage);
  const addToast = useAppStore((s) => s.addToast);

  const upcomingPassengers = bookings
    .filter((b) => b.status === "Upcoming")
    .reduce((sum, b) => sum + b.seats.length, 0);

  const handleBeginTrip = () => {
    setDriverTripStage("active");
    addToast("Live trip started. GPS telemetry broadcasting.", "success");
    navigate("/driver/active");
  };

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          variant="navy"
          title={t("driver.tripDetails")}
          subtitle={driver.assignedBusCode}
        />

        <div className="flex-1 space-y-4 px-4 py-4">
          <Card className="space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Active Corridor
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-ink">
                {driver.route}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-[14px] bg-surface-subtle p-3 border border-line/60">
              <div>
                <p className="text-[11px] text-muted">Next Stop</p>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-ink">
                  <MapPin className="h-4 w-4 text-primary" />
                  {driver.nextStop}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted">Scheduled ETA</p>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-primary">
                  <Clock className="h-4 w-4" />
                  {driver.eta}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-[14px] border border-line px-3.5 py-3 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-ink">
                <Users className="h-4 w-4 text-primary" />
                Confirmed Manifest
              </span>
              <span className="font-extrabold text-primary">
                {22 + upcomingPassengers} Passengers
              </span>
            </div>
          </Card>

          <Button
            size="lg"
            fullWidth
            leftIcon={<Play className="h-4 w-4" />}
            onClick={handleBeginTrip}
          >
            {t("driver.beginTrip")}
          </Button>
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
