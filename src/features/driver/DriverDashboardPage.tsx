import React from "react";
import { useNavigate } from "react-router-dom";
import { Bus, Play, LogOut, Star, Clock, ShieldCheck, Users, ChevronRight } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { Button, Card, Chip, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function DriverDashboardPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const driver = useAppStore((s) => s.driverProfile);
  const buses = useAppStore((s) => s.buses);
  const driverTripStage = useAppStore((s) => s.driverTripStage);
  const setDriverTripStage = useAppStore((s) => s.setDriverTripStage);
  const logoutDriver = useAppStore((s) => s.logoutDriver);

  const assignedBus =
    buses.find((b) => b.id === driver.assignedBusId) ?? buses[0];
  const bookedSeats = assignedBus.seats.filter((s) => s.status === "booked").length;
  const availableSeats = assignedBus.totalSeats - bookedSeats;

  const handleStartTrip = () => {
    setDriverTripStage("ready");
    navigate("/driver/trip");
  };

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          variant="navy"
          title={t("driver.dashboard")}
          subtitle={`${driver.name} · ${driver.id}`}
          showBack={false}
          rightAction={
            <button
              type="button"
              onClick={() => {
                logoutDriver();
                navigate("/driver/login");
              }}
              aria-label="Logout driver"
              className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/10 text-white hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" />
            </button>
          }
        />

        <div className="flex-1 space-y-4 px-4 py-4">
          {/* Assigned Bus Hero Card */}
          <Card className="bg-header-navy text-white border-none space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                  {t("driver.assignedBus")}
                </p>
                <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-accent-yellow">
                  {driver.assignedBusCode}
                </h2>
                <p className="text-xs font-medium text-white/85">
                  Super Luxury · {driver.route}
                </p>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white/15">
                <Bus className="h-6 w-6 text-white" />
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-white/85">
                <Clock className="h-3.5 w-3.5" />
                {driver.shift}
              </span>
              <Chip variant="success">{driver.status}</Chip>
            </div>
          </Card>

          {/* Driver Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <Card padding="sm" className="space-y-1">
              <p className="text-[11px] font-semibold text-muted">Safety Rating</p>
              <p className="flex items-center gap-1 text-lg font-extrabold text-ink">
                <Star className="h-4 w-4 fill-accent-yellow text-accent-yellow" />
                {driver.rating} / 5.0
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <p className="text-[11px] font-semibold text-muted">Vehicle Health</p>
              <p className="flex items-center gap-1 text-lg font-extrabold text-success">
                <ShieldCheck className="h-4 w-4" />
                Optimal
              </p>
            </Card>
          </div>

          {/* Primary Action */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">Next Scheduled Stop</span>
              <span className="font-bold text-ink">{driver.nextStop}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">Target ETA</span>
              <span className="font-bold text-primary">{driver.eta}</span>
            </div>

            {driverTripStage === "active" ? (
              <Button
                size="lg"
                fullWidth
                variant="secondary"
                onClick={() => navigate("/driver/active")}
              >
                Resume Active Trip
              </Button>
            ) : (
              <Button
                size="lg"
                fullWidth
                leftIcon={<Play className="h-4 w-4" />}
                onClick={handleStartTrip}
              >
                {t("driver.startTrip")}
              </Button>
            )}
          </Card>

          <Card
            interactive
            onClick={() => navigate("/driver/passenger-count")}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-success-soft text-success">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-ink">Passenger Count</p>
                <p className="text-xs font-medium text-muted">
                  {bookedSeats} Booked · {availableSeats} Available ({assignedBus.totalSeats} Total)
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted" />
          </Card>
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
