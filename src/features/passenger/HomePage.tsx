import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  MapPin,
  ArrowUpDown,
  Calendar,
  Search,
  Compass,
  Navigation,
  ShieldAlert,
  Sparkles,
  ChevronRight,
  Bus,
  Users,
} from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { Button, Card, Input, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function HomePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const search = useAppStore((s) => s.search);
  const setSearch = useAppStore((s) => s.setSearch);
  const swapCities = useAppStore((s) => s.swapCities);
  const unreadCount = useAppStore(
    (s) => s.notifications.filter((n) => !n.read).length
  );

  const quickTiles = [
    {
      label: t("home.nearbyStops"),
      icon: <MapPin className="h-5 w-5" />,
      to: "/stops",
      accent: "bg-primary-soft text-primary",
    },
    {
      label: t("home.journeyPlanner"),
      icon: <Compass className="h-5 w-5" />,
      to: "/planner",
      accent: "bg-primary-soft text-primary",
    },
    {
      label: t("home.liveTracking"),
      icon: <Navigation className="h-5 w-5" />,
      to: "/track",
      accent: "bg-success-soft text-success",
    },
    {
      label: t("home.emergencySos"),
      icon: <ShieldAlert className="h-5 w-5" />,
      to: "/emergency",
      accent: "bg-danger-soft text-danger",
    },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/buses");
  };

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col pb-5">
        {/* Top Blue Gradient Header */}
        <div className="bg-header-blue px-4 pt-4 pb-16 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                {t("home.greeting")}
              </h1>
              <p className="mt-0.5 text-xs font-medium text-white/85">
                {t("home.subtitle")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/notifications")}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-extrabold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Floating Search Card */}
        <div className="-mt-12 px-4">
          <Card padding="md" className="space-y-3">
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="relative space-y-2.5">
                <Input
                  label={t("home.from")}
                  value={search.from}
                  onChange={(e) => setSearch({ from: e.target.value })}
                  leftIcon={<Bus className="h-4 w-4" />}
                  placeholder="Hyderabad"
                  required
                />

                <button
                  type="button"
                  onClick={swapCities}
                  aria-label="Swap origin and destination"
                  className="absolute right-3 top-[54px] z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-primary shadow-sm hover:bg-primary-soft active:scale-95"
                >
                  <ArrowUpDown className="h-4 w-4" />
                </button>

                <Input
                  label={t("home.to")}
                  value={search.to}
                  onChange={(e) => setSearch({ to: e.target.value })}
                  leftIcon={<MapPin className="h-4 w-4" />}
                  placeholder="Tirupati"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  label={t("home.date")}
                  type="date"
                  value={search.date}
                  onChange={(e) => setSearch({ date: e.target.value })}
                  leftIcon={<Calendar className="h-4 w-4" />}
                  required
                />
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted">
                    {t("home.boardingPoint")}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate("/stops")}
                    className="flex min-h-[46px] w-full items-center justify-between gap-1 rounded-[14px] border border-line bg-surface-subtle px-3 text-left text-xs font-semibold text-ink hover:border-primary"
                  >
                    <span className="truncate">{search.boardingStop}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                fullWidth
                leftIcon={<Search className="h-4 w-4" />}
              >
                {t("home.searchBuses")}
              </Button>
            </form>
          </Card>
        </div>

        {/* Quick Tiles */}
        <section className="mt-5 px-4" aria-label={t("home.quickActions")}>
          <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
            {t("home.quickActions")}
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {quickTiles.map((tile) => (
              <button
                key={tile.to}
                type="button"
                onClick={() => navigate(tile.to)}
                className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-card border border-line/70 bg-surface p-2 text-center shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${tile.accent}`}
                >
                  {tile.icon}
                </span>
                <span className="text-[11px] font-semibold leading-tight text-ink">
                  {tile.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* AI Assistant Banner */}
        <section className="mt-5 px-4">
          <button
            type="button"
            onClick={() => navigate("/assistant")}
            className="flex w-full items-center justify-between gap-3 rounded-card-lg bg-header-blue p-4 text-left text-white shadow-card transition hover:brightness-105 active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white/15 backdrop-blur-sm">
                <Sparkles className="h-5 w-5 text-accent-yellow" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold">{t("home.aiBannerTitle")}</h2>
                <p className="text-xs text-white/85">{t("home.aiBannerDesc")}</p>
              </div>
            </div>
            <span className="shrink-0 rounded-pill bg-white px-3 py-1.5 text-xs font-bold text-primary">
              {t("home.askAi")}
            </span>
          </button>
        </section>

        {/* Live Seat Availability & Passenger Count Card */}
        <section className="mt-3.5 px-4">
          <button
            type="button"
            onClick={() => navigate("/occupancy")}
            className="flex w-full items-center justify-between gap-3 rounded-card border border-line bg-surface p-3.5 text-left shadow-card transition hover:border-primary/40"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-success-soft text-success">
                <Users className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink">
                  Live Seat Availability
                </h2>
                <p className="text-xs text-muted">
                  Check booked & available seats across buses
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted" />
          </button>
        </section>
      </PageTransition>
    </PassengerLayout>
  );
}
