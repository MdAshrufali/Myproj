import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Info } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import {
  Button,
  Chip,
  Header,
  PageTransition,
  SeatMap,
  Sheet,
} from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import { SeatItem } from "../../shared/types";
import clsx from "clsx";

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function BookingStepper({ activeStep }: { activeStep: 1 | 2 | 3 }) {
  const { t } = useTranslation();
  const steps = [
    { step: 1, label: t("seats.stepSeats") },
    { step: 2, label: t("seats.stepPassengers") },
    { step: 3, label: t("seats.stepPayment") },
  ];

  return (
    <div className="grid grid-cols-3 gap-2" role="list" aria-label="Booking steps">
      {steps.map((item) => {
        const isCurrent = item.step === activeStep;
        return (
          <div
            key={item.step}
            role="listitem"
            aria-current={isCurrent ? "step" : undefined}
            className={clsx(
              "rounded-pill py-1.5 text-center text-xs font-bold transition",
              isCurrent
                ? "bg-white text-primary shadow-sm"
                : "bg-white/20 text-white/90"
            )}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
}

export function SeatSelectionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const buses = useAppStore((s) => s.buses);
  const search = useAppStore((s) => s.search);
  const selectedBusId = useAppStore((s) => s.selectedBusId);
  const selectedSeats = useAppStore((s) => s.selectedSeats);
  const seatHoldExpiresAt = useAppStore((s) => s.seatHoldExpiresAt);
  const selectBus = useAppStore((s) => s.selectBus);
  const toggleSeat = useAppStore((s) => s.toggleSeat);
  const expireSeatHold = useAppStore((s) => s.expireSeatHold);
  const addToast = useAppStore((s) => s.addToast);

  const [infoOpen, setInfoOpen] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number>(5 * 60 * 1000);

  const bus = buses.find((b) => b.id === (id ?? selectedBusId)) ?? buses[0];
  const bookedCount = bus.seats.filter((s) => s.status === "booked").length;
  const availableCount = bus.totalSeats - bookedCount;

  useEffect(() => {
    if (bus && selectedBusId !== bus.id) {
      selectBus(bus.id);
    }
  }, [bus, selectedBusId, selectBus]);

  // Real 05:00 countdown that releases held seats on expiry
  useEffect(() => {
    if (!seatHoldExpiresAt || selectedSeats.length === 0) {
      setRemainingMs(5 * 60 * 1000);
      return;
    }

    const update = () => {
      const diff = seatHoldExpiresAt - Date.now();
      if (diff <= 0) {
        setRemainingMs(0);
        expireSeatHold();
        addToast(t("seats.holdExpired"), "warning");
      } else {
        setRemainingMs(diff);
      }
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [seatHoldExpiresAt, selectedSeats.length, expireSeatHold, addToast, t]);

  const handleToggleSeat = (seat: SeatItem) => {
    const res = toggleSeat(seat.number);
    if (!res.ok && res.reason === "max") {
      addToast(t("seats.maxToast"), "warning");
    }
  };

  const formattedDate = (() => {
    try {
      const d = new Date(search.date);
      if (Number.isNaN(d.getTime())) return "Tue, 24 Apr";
      return d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
      });
    } catch {
      return "Tue, 24 Apr";
    }
  })();

  const totalFare = bus.fare * selectedSeats.length;
  const countdownText = formatCountdown(remainingMs);

  return (
    <PassengerLayout hideBottomNav>
      <PageTransition className="flex flex-1 flex-col bg-app">
        {/* Blue Gradient Header + 3-Step Pills (Image 1 exact) */}
        <Header
          title={t("seats.title")}
          className="pb-12"
          rightAction={
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label={t("seats.seatInfoTitle")}
              className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <Info className="h-5 w-5" />
            </button>
          }
          bottomSlot={<BookingStepper activeStep={1} />}
        />

        {/* Floating White Trip Card (overlapping header) */}
        <div className="-mt-7 px-4">
          <div className="flex items-center justify-between gap-3 rounded-card-lg border border-line/70 bg-surface px-4 py-3.5 shadow-card">
            <div className="min-w-0">
              <h2 className="truncate text-base font-extrabold text-ink">
                {search.from || bus.from} → {search.to || bus.to}
              </h2>
              <p className="mt-0.5 truncate text-xs font-medium text-muted">
                APSRTC {bus.name} · {bus.layout} · {formattedDate}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-xl font-extrabold leading-none text-primary">
                {availableCount}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-muted">
                {t("common.seatsLeft")}
              </div>
              <button
                type="button"
                onClick={() => navigate("/occupancy")}
                className="mt-0.5 text-[10px] font-bold text-primary underline underline-offset-2"
              >
                {bookedCount}/{bus.totalSeats} booked · Live
              </button>
            </div>
          </div>
        </div>

        {/* Legend Row (Available, Selected, Booked, Ladies, Window) */}
        <div className="px-4 pt-4 pb-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-ink">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-[5px] border border-primary/70 bg-surface" />
              {t("seats.available")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-[5px] bg-primary shadow-sm" />
              {t("seats.selected")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-[5px] bg-booked" />
              {t("seats.booked")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-[5px] border border-ladies-border bg-ladies" />
              {t("seats.ladies")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-[5px] border border-primary/70 border-l-[3.5px] border-l-primary bg-surface" />
              {t("seats.window")}
            </span>
          </div>
        </div>

        {/* 2+2 Seat Map Card */}
        <div className="flex-1 px-4 pb-6">
          <SeatMap
            seats={bus.seats}
            selectedSeats={selectedSeats}
            onToggleSeat={handleToggleSeat}
          />
        </div>

        {/* Sticky Bottom Sheet (Image 1 exact) */}
        <div className="sticky bottom-0 z-20 rounded-t-sheet border-t border-line/70 bg-surface px-4 pt-4 pb-4 shadow-sheet">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 min-h-[32px]">
              {selectedSeats.length > 0 ? (
                selectedSeats.map((num) => (
                  <Chip
                    key={num}
                    variant="soft"
                    onRemove={() => toggleSeat(num)}
                  >
                    Seat {num}
                  </Chip>
                ))
              ) : (
                <span className="text-xs font-semibold text-muted">
                  {t("seats.selectPrompt")}
                </span>
              )}
            </div>

            <div className="shrink-0 text-right">
              <div className="text-xs font-medium text-muted">
                {selectedSeats.length} {selectedSeats.length === 1 ? "seat" : "seats"} · ₹
                {bus.fare} {t("common.each")}
              </div>
              <div className="text-xl font-extrabold text-ink">₹{totalFare}</div>
            </div>
          </div>

          <Button
            size="lg"
            fullWidth
            disabled={selectedSeats.length === 0}
            onClick={() => navigate("/book/passengers")}
          >
            {t("seats.proceed")}
          </Button>

          <p className="mt-2.5 text-center text-xs font-medium text-muted">
            {t("seats.holdNotice", { time: countdownText })}
          </p>
        </div>

        {/* Seat-type Information Sheet */}
        <Sheet
          open={infoOpen}
          onClose={() => setInfoOpen(false)}
          title={t("seats.seatInfoTitle")}
        >
          <div className="space-y-3 text-xs text-ink">
            <div className="rounded-[14px] border border-line bg-surface-subtle p-3">
              <p className="font-bold text-primary">Window Seats (Thick Blue Edge)</p>
              <p className="mt-0.5 text-muted">
                Seats with a thick outer border sit right next to panoramic tinted windows.
              </p>
            </div>
            <div className="rounded-[14px] border border-ladies-border/40 bg-ladies p-3">
              <p className="font-bold text-ladies-text">Ladies Reserved Seats</p>
              <p className="mt-0.5 text-ladies-text/85">
                Light purple seats (5 & 6) are prioritized for female passengers for extra safety.
              </p>
            </div>
            <div className="rounded-[14px] border border-line bg-surface-subtle p-3">
              <p className="font-bold text-ink">5-Minute Seat Hold</p>
              <p className="mt-0.5 text-muted">
                Selected seats (up to 4 per booking) are temporarily held for 5 minutes while you complete passenger details and payment.
              </p>
            </div>
          </div>
        </Sheet>
      </PageTransition>
    </PassengerLayout>
  );
}
