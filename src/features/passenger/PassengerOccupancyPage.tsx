import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bus,
  Users,
  Armchair,
  CheckCircle2,
  RefreshCw,
  Info,
  ArrowRight,
  Printer,
} from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { Button, Card, Header, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import clsx from "clsx";

export function PassengerOccupancyPage() {
  const navigate = useNavigate();

  const buses = useAppStore((s) => s.buses);
  const selectedBusId = useAppStore((s) => s.selectedBusId);
  const selectBus = useAppStore((s) => s.selectBus);

  const [activeId, setActiveId] = useState<string>(
    selectedBusId ?? buses[0]?.id ?? "bus-super-luxury"
  );

  const bus = buses.find((b) => b.id === activeId) ?? buses[0];
  const totalCapacity = bus.totalSeats;
  const bookedSeats = bus.seats.filter((s) => s.status === "booked").length;
  const availableSeats = totalCapacity - bookedSeats;
  const occupancyPct =
    totalCapacity > 0 ? Math.round((bookedSeats / totalCapacity) * 100) : 0;

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (occupancyPct / 100) * circumference;

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app pb-5">
        <Header
          title="Live Seat Availability"
          subtitle={`${bus.from} → ${bus.to} · Real-Time Bus Occupancy`}
        />

        <div className="flex-1 space-y-3.5 px-4 pt-3.5">
          {/* Bus Switcher Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {buses.map((item) => {
              const itemBooked = item.seats.filter((s) => s.status === "booked").length;
              const itemAvail = item.totalSeats - itemBooked;
              const active = item.id === bus.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={clsx(
                    "shrink-0 rounded-[14px] border px-3 py-2 text-left transition",
                    active
                      ? "border-primary bg-primary text-white shadow-sm"
                      : "border-line bg-surface text-ink hover:border-primary/40"
                  )}
                >
                  <p className="text-xs font-extrabold">{item.name}</p>
                  <p
                    className={clsx(
                      "text-[10px] font-semibold",
                      active ? "text-white/85" : "text-muted"
                    )}
                  >
                    {item.code} · {itemAvail} left
                  </p>
                </button>
              );
            })}
          </div>

          {/* Bus Banner */}
          <div className="flex items-center justify-between gap-2 rounded-[14px] bg-header-navy px-3.5 py-2.5 text-xs font-bold text-white shadow-card">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Bus className="h-4 w-4 shrink-0 text-accent-yellow" />
              <span className="truncate">
                {bus.code} | {bus.name} ({bus.departureTime})
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-success px-2.5 py-0.5 text-[10px] font-extrabold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              Live
            </span>
          </div>

          {/* Main Passenger Count & Seat Occupancy Card */}
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-ink">
                <Users className="h-5 w-5 text-primary" />
                Passenger Count
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-success-soft px-2.5 py-1 text-[11px] font-bold text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                Auto Updated
              </span>
            </div>

            {/* 3 Clear KPI Cards for Passenger View */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-[12px] border border-success/20 bg-success-soft/65 p-2.5 text-center">
                <Users className="mx-auto h-4 w-4 text-success" aria-hidden="true" />
                <div className="mt-1 text-xl font-extrabold leading-none text-success tabular-nums">
                  {bookedSeats}
                </div>
                <p className="mt-1 text-[10px] font-bold leading-tight text-ink">
                  Seats Booked
                </p>
              </div>

              <div className="rounded-[12px] border border-primary/20 bg-primary-soft/65 p-2.5 text-center">
                <Armchair className="mx-auto h-4 w-4 text-primary" aria-hidden="true" />
                <div className="mt-1 text-xl font-extrabold leading-none text-primary tabular-nums">
                  {availableSeats}
                </div>
                <p className="mt-1 text-[10px] font-bold leading-tight text-ink">
                  Available Seats
                </p>
              </div>

              <div className="rounded-[12px] border border-ladies-border/25 bg-ladies/65 p-2.5 text-center">
                <Bus className="mx-auto h-4 w-4 text-ladies-text" aria-hidden="true" />
                <div className="mt-1 text-xl font-extrabold leading-none text-ladies-text tabular-nums">
                  {totalCapacity}
                </div>
                <p className="mt-1 text-[10px] font-bold leading-tight text-ink">
                  Total Capacity
                </p>
              </div>
            </div>

            {/* Circular + Linear Seat Occupancy Indicator */}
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
                    Just Now
                  </span>
                </div>

                <div
                  className="h-2.5 w-full overflow-hidden rounded-full bg-booked"
                  role="progressbar"
                  aria-valuenow={occupancyPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Bus seat occupancy percentage"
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
                    Booked ({bookedSeats})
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
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-primary-soft text-primary">
                <Printer className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-extrabold text-ink">
                  Automatic Seat Sync Active
                </h3>
                <p className="text-[11px] leading-snug text-muted">
                  Available seats update automatically whenever onboard tickets or online bookings occur.
                </p>
              </div>
            </div>
          </Card>

          <div className="flex items-center gap-2 rounded-[14px] border border-primary/20 bg-primary-soft/60 px-3.5 py-2.5 text-xs font-semibold text-ink">
            <Info className="h-4 w-4 shrink-0 text-primary" />
            <span>
              Tap below to view the 2+2 seat map and reserve available seats.
            </span>
          </div>

          <Button
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => {
              selectBus(bus.id);
              navigate(`/buses/${bus.id}/seats`);
            }}
          >
            Choose Your Seats ({availableSeats} Available)
          </Button>
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
