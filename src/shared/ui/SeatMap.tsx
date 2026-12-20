import React from "react";
import { Disc } from "lucide-react";
import { SeatItem } from "../types";
import { SeatButton } from "./SeatButton";
import { useTranslation } from "../../i18n";

export interface SeatMapProps {
  seats: SeatItem[];
  selectedSeats: number[];
  onToggleSeat: (seat: SeatItem) => void;
}

export function SeatMap({ seats, selectedSeats, onToggleSeat }: SeatMapProps) {
  const { t } = useTranslation();

  // Group seats by row (2 left + aisle row number + 2 right)
  const rows = Array.from(new Set(seats.map((s) => s.row))).sort((a, b) => a - b);

  return (
    <div className="rounded-[24px] border border-line/70 bg-surface p-4 shadow-card">
      {/* Driver & Front Door Header (matches Image 1) */}
      <div className="flex items-center justify-between px-1 pb-3">
        <div className="flex items-center gap-2 text-ink">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink/80">
            <Disc className="h-4 w-4 text-ink" aria-hidden="true" />
          </div>
          <span className="text-xs font-semibold text-muted">{t("seats.driver")}</span>
        </div>
        <span className="text-xs font-semibold text-muted">
          {t("seats.frontDoor")} ▸
        </span>
      </div>

      {/* Dashed divider */}
      <div className="mb-4 border-t border-dashed border-line" />

      {/* 2+2 Seat Grid with Row Number in Aisle */}
      <div className="space-y-2.5" role="group" aria-label="Bus 2+2 seat layout">
        {rows.map((rowNum) => {
          const rowSeats = seats.filter((s) => s.row === rowNum).sort((a, b) => a.number - b.number);
          const leftSeats = rowSeats.filter((s) => s.side === "left");
          const rightSeats = rowSeats.filter((s) => s.side === "right");

          return (
            <div
              key={rowNum}
              className="grid grid-cols-[1fr_1fr_28px_1fr_1fr] items-center gap-2"
            >
              {leftSeats.map((seat) => (
                <SeatButton
                  key={seat.number}
                  seat={seat}
                  selected={selectedSeats.includes(seat.number)}
                  onToggle={onToggleSeat}
                />
              ))}

              <div
                aria-hidden="true"
                className="flex items-center justify-center text-xs font-semibold text-muted"
              >
                {rowNum}
              </div>

              {rightSeats.map((seat) => (
                <SeatButton
                  key={seat.number}
                  seat={seat}
                  selected={selectedSeats.includes(seat.number)}
                  onToggle={onToggleSeat}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
