import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bus,
  MapPin,
  Users,
  Armchair,
  Ticket,
  Printer,
  CheckCircle2,
  RefreshCw,
  Info,
  ChevronRight,
  ChevronLeft,
  LogOut as ExitIcon,
} from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import {
  BrandWordmark,
  Button,
  Card,
  PageTransition,
  Sheet,
} from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import clsx from "clsx";

interface TicketActivityItem {
  id: string;
  passengers: number;
  delta: number;
  time: string;
}

const INITIAL_TICKET_ACTIVITY: TicketActivityItem[] = [
  { id: "TKT-1025", passengers: 2, delta: 2, time: "09:40 AM" },
  { id: "TKT-1024", passengers: 1, delta: 1, time: "09:38 AM" },
  { id: "TKT-1023", passengers: 3, delta: 3, time: "09:35 AM" },
];

export function DriverPassengerCountPage() {
  const navigate = useNavigate();

  const driver = useAppStore((s) => s.driverProfile);
  const driverTripStage = useAppStore((s) => s.driverTripStage);
  const buses = useAppStore((s) => s.buses);
  const updateBusOccupancy = useAppStore((s) => s.updateBusOccupancy);
  const addToast = useAppStore((s) => s.addToast);

  const bus = buses.find((b) => b.id === driver.assignedBusId) ?? buses[0];

  const totalCapacity = bus.totalSeats;
  const bookedSeats = bus.seats.filter((s) => s.status === "booked").length;
  const availableSeats = totalCapacity - bookedSeats;
  const occupancyPct =
    totalCapacity > 0 ? Math.round((bookedSeats / totalCapacity) * 100) : 0;

  const [activity, setActivity] = useState<TicketActivityItem[]>(
    INITIAL_TICKET_ACTIVITY
  );
  const [ticketsPrinted, setTicketsPrinted] = useState<number>(16);
  const [lastUpdated, setLastUpdated] = useState<string>("Just Now");
  const [printOpen, setPrintOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [viewAllOpen, setViewAllOpen] = useState(false);
  const [ticketPax, setTicketPax] = useState(2);
  const [exitPax, setExitPax] = useState(1);

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (occupancyPct / 100) * circumference;

  const nowTime = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const handlePrintTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = updateBusOccupancy(bus.id, ticketPax);
    if (!ok) {
      addToast(`Only ${availableSeats} seat(s) left on ${bus.code}`, "warning");
      return;
    }
    const nextId = `TKT-${1026 + activity.length - INITIAL_TICKET_ACTIVITY.length}`;
    setActivity((prev) => [
      { id: nextId, passengers: ticketPax, delta: ticketPax, time: nowTime() },
      ...prev,
    ]);
    setTicketsPrinted((n) => n + 1);
    setLastUpdated(nowTime());
    setPrintOpen(false);
    addToast(
      `Ticket ${nextId} printed (+${ticketPax}). ${availableSeats - ticketPax} seats left.`,
      "success"
    );
  };

  const handleRecordExit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = updateBusOccupancy(bus.id, -exitPax);
    if (!ok) {
      addToast(`Only ${bookedSeats} occupied seat(s) to release`, "warning");
      return;
    }
    const exitId = `EXIT-${Date.now().toString().slice(-4)}`;
    setActivity((prev) => [
      { id: exitId, passengers: exitPax, delta: -exitPax, time: nowTime() },
      ...prev,
    ]);
    setLastUpdated(nowTime());
    setExitOpen(false);
    addToast(
      `${exitPax} passenger(s) exited. ${availableSeats + exitPax} seats available.`,
      "info"
    );
  };

  return (
    <DriverLayout>
      <PageTransition className="flex flex-1 flex-col bg-app pb-4">
        {/* Top Blue Header (matches reference image) */}
        <header className="bg-header-blue px-4 pt-3.5 pb-4 text-white shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => navigate("/driver/dashboard")}
                aria-label="Back to Driver Dashboard"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {/* Circular APSRTC Emblem */}
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-accent-yellow bg-surface shadow-sm"
              >
                <svg viewBox="0 0 36 36" className="h-8 w-8">
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    className="fill-accent-yellow/25 stroke-danger"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="7"
                    className="fill-primary stroke-navy"
                    strokeWidth="1"
                  />
                  <circle cx="18" cy="18" r="3" className="fill-accent-yellow" />
                </svg>
              </div>

              <div className="min-w-0">
                <BrandWordmark size="md" />
                <p className="truncate text-[11px] font-semibold text-white/85">
                  Driver Operations
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-success px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              {driverTripStage === "active" ? "Live Trip" : "Live Trip"}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-[14px] border border-white/15 bg-navy/45 px-3.5 py-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Bus className="h-4 w-4 shrink-0 text-accent-yellow" />
              <span className="truncate">
                Bus {bus.code} | {bus.from} → {bus.to}
              </span>
            </span>
            <MapPin className="h-4 w-4 shrink-0 text-accent-yellow" aria-hidden="true" />
          </div>
        </header>

        <div className="flex-1 space-y-3.5 px-4 pt-3.5">
          {/* Passenger Count & Seat Occupancy Card */}
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h1 className="inline-flex items-center gap-2 text-base font-extrabold text-ink">
                <Users className="h-5 w-5 text-primary" />
                Passenger Count
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-success-soft px-2.5 py-1 text-[11px] font-bold text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                Auto Updated
              </span>
            </div>

            {/* 4 KPI Cards (Single 4-Column Row) */}
            <div className="grid grid-cols-4 gap-1.5">
              <div className="rounded-[12px] border border-success/20 bg-success-soft/65 px-1.5 py-2.5 text-center">
                <Users className="mx-auto h-4 w-4 text-success" aria-hidden="true" />
                <div className="mt-1 text-xl font-extrabold leading-none text-success tabular-nums">
                  {bookedSeats}
                </div>
                <p className="mt-1 text-[10px] font-bold leading-tight text-ink">
                  Seats Booked
                </p>
              </div>

              <div className="rounded-[12px] border border-primary/20 bg-primary-soft/65 px-1.5 py-2.5 text-center">
                <Armchair className="mx-auto h-4 w-4 text-primary" aria-hidden="true" />
                <div className="mt-1 text-xl font-extrabold leading-none text-primary tabular-nums">
                  {availableSeats}
                </div>
                <p className="mt-1 text-[10px] font-bold leading-tight text-ink">
                  Available Seats
                </p>
              </div>

              <div className="rounded-[12px] border border-ladies-border/25 bg-ladies/65 px-1.5 py-2.5 text-center">
                <Bus className="mx-auto h-4 w-4 text-ladies-text" aria-hidden="true" />
                <div className="mt-1 text-xl font-extrabold leading-none text-ladies-text tabular-nums">
                  {totalCapacity}
                </div>
                <p className="mt-1 text-[10px] font-bold leading-tight text-ink">
                  Total Capacity
                </p>
              </div>

              <div className="rounded-[12px] border border-warning/25 bg-warning-soft/75 px-1.5 py-2.5 text-center">
                <Ticket className="mx-auto h-4 w-4 text-warning" aria-hidden="true" />
                <div className="mt-1 text-xl font-extrabold leading-none text-warning tabular-nums">
                  {ticketsPrinted}
                </div>
                <p className="mt-1 text-[10px] font-bold leading-tight text-ink">
                  Tickets Printed
                </p>
              </div>
            </div>

            {/* Seat Occupancy Ring + Progress Bar */}
            <div className="flex items-center gap-3.5 border-t border-line/70 pt-3.5">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    strokeWidth="8"
                    className="stroke-booked"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    className={clsx(
                      "transition-all duration-500",
                      occupancyPct >= 90
                        ? "stroke-danger"
                        : occupancyPct >= 75
                        ? "stroke-warning"
                        : "stroke-success"
                    )}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-base font-extrabold leading-none text-ink tabular-nums">
                    {occupancyPct}%
                  </span>
                  <span className="mt-0.5 text-[9px] font-bold text-muted">
                    Occupied
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-muted">Seat Occupancy</p>
                    <p className="text-sm font-extrabold text-ink tabular-nums">
                      {bookedSeats} / {totalCapacity} Seats
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-[10px] bg-success-soft px-2 py-1 text-[10px] font-bold text-success">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    {lastUpdated}
                  </span>
                </div>

                <div
                  className="h-2.5 w-full overflow-hidden rounded-full bg-booked"
                  role="progressbar"
                  aria-valuenow={occupancyPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Seat occupancy percentage"
                >
                  <div
                    className={clsx(
                      "h-full rounded-full transition-all duration-500",
                      occupancyPct >= 90
                        ? "bg-danger"
                        : occupancyPct >= 75
                        ? "bg-warning"
                        : "bg-success"
                    )}
                    style={{ width: `${occupancyPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-success" />
                    Occupied ({bookedSeats})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    Available ({availableSeats})
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Automatic Counting Active Banner */}
          <Card padding="sm" className="border-primary/25 bg-surface-subtle">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-primary-soft text-primary">
                  <Printer className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xs font-extrabold text-ink">
                    Automatic Counting Active!
                  </h2>
                  <p className="text-[11px] leading-snug text-muted">
                    Passengers are counted automatically based on printed tickets.
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-[12px] bg-primary px-2.5 py-1.5 text-center text-[10px] font-extrabold leading-tight text-white">
                No Scan
                <br />
                Required
              </span>
            </div>
          </Card>

          {/* Recent Ticket Activity */}
          <Card padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink">
                <Ticket className="h-4 w-4 text-primary" />
                Recent Ticket Activity
              </h2>
              <button
                type="button"
                onClick={() => setViewAllOpen(true)}
                className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline"
              >
                <span>View All</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-line/60">
              {activity.slice(0, 3).map((tx) => {
                const isExit = tx.delta < 0;
                return (
                  <div
                    key={`${tx.id}-${tx.time}`}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-primary-soft text-primary">
                        <Ticket className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 truncate">
                        <span className="font-extrabold text-ink">{tx.id}</span>
                        <span className="text-muted">
                          {" "}
                          – {tx.passengers}{" "}
                          {tx.passengers === 1 ? "Passenger" : "Passengers"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={clsx(
                          "inline-flex items-center rounded-pill px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums",
                          isExit
                            ? "bg-danger-soft text-danger"
                            : "bg-success-soft text-success"
                        )}
                      >
                        {tx.delta > 0 ? `+${tx.delta}` : tx.delta}
                      </span>
                      <span className="text-[11px] font-semibold text-muted tabular-nums">
                        {tx.time}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Info Notice */}
          <div className="flex items-center gap-2 rounded-[14px] border border-primary/20 bg-primary-soft/60 px-3.5 py-2.5 text-xs font-semibold text-ink">
            <Info className="h-4 w-4 shrink-0 text-primary" />
            <span>
              Available seats update automatically whenever a ticket is printed.
            </span>
          </div>

          {/* Interactive Print / Exit Controls */}
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={() => setPrintOpen(true)}
            >
              Print Ticket (+)
            </Button>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<ExitIcon className="h-4 w-4" />}
              onClick={() => setExitOpen(true)}
            >
              Passenger Exit (-)
            </Button>
          </div>
        </div>

        {/* Print Ticket Sheet */}
        <Sheet
          open={printOpen}
          onClose={() => setPrintOpen(false)}
          title="Simulate Ticket Print"
        >
          <form onSubmit={handlePrintTicket} className="space-y-4">
            <p className="text-xs text-muted">
              Select number of passengers on the printed ticket. This updates booked seats and available seats live across the app.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTicketPax(n)}
                  className={clsx(
                    "min-h-[46px] rounded-[12px] border text-sm font-extrabold",
                    ticketPax === n
                      ? "border-primary bg-primary text-white"
                      : "border-line bg-surface-subtle text-ink"
                  )}
                >
                  +{n}
                </button>
              ))}
            </div>
            <Button type="submit" fullWidth leftIcon={<Printer className="h-4 w-4" />}>
              Print Ticket (+{ticketPax})
            </Button>
          </form>
        </Sheet>

        {/* Passenger Exit Sheet */}
        <Sheet
          open={exitOpen}
          onClose={() => setExitOpen(false)}
          title="Record Passenger Exit"
        >
          <form onSubmit={handleRecordExit} className="space-y-4">
            <p className="text-xs text-muted">
              Record exiting passengers to decrease booked seats ({bookedSeats}) and increase available seats ({availableSeats}).
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setExitPax(n)}
                  className={clsx(
                    "min-h-[46px] rounded-[12px] border text-sm font-extrabold",
                    exitPax === n
                      ? "border-primary bg-primary text-white"
                      : "border-line bg-surface-subtle text-ink"
                  )}
                >
                  -{n}
                </button>
              ))}
            </div>
            <Button type="submit" fullWidth leftIcon={<ExitIcon className="h-4 w-4" />}>
              Confirm Exit (-{exitPax})
            </Button>
          </form>
        </Sheet>

        {/* View All Activity Sheet */}
        <Sheet
          open={viewAllOpen}
          onClose={() => setViewAllOpen(false)}
          title="All Ticket Activity"
        >
          <div className="divide-y divide-line rounded-[14px] border border-line">
            {activity.map((tx) => (
              <div
                key={`${tx.id}-${tx.time}`}
                className="flex items-center justify-between px-3 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-ink">{tx.id}</p>
                  <p className="text-[11px] text-muted">
                    {tx.passengers} {tx.passengers === 1 ? "Passenger" : "Passengers"} · {tx.time}
                  </p>
                </div>
                <span
                  className={clsx(
                    "rounded-pill px-2.5 py-0.5 text-[11px] font-extrabold",
                    tx.delta < 0
                      ? "bg-danger-soft text-danger"
                      : "bg-success-soft text-success"
                  )}
                >
                  {tx.delta > 0 ? `+${tx.delta}` : tx.delta}
                </span>
              </div>
            ))}
          </div>
        </Sheet>
      </PageTransition>
    </DriverLayout>
  );
}
