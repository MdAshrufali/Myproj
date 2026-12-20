import React from "react";
import clsx from "clsx";
import { SeatItem } from "../types";

export interface SeatButtonProps {
  seat: SeatItem;
  selected: boolean;
  onToggle: (seat: SeatItem) => void;
}

export function SeatButton({ seat, selected, onToggle }: SeatButtonProps) {
  const isBooked = seat.status === "booked";
  const isLadies = seat.status === "ladies";

  const statusText = isBooked
    ? "Booked"
    : selected
    ? "Selected"
    : isLadies
    ? "Ladies"
    : "Available";

  const windowBorderClass =
    seat.isWindow && !isBooked && !selected
      ? seat.side === "left"
        ? isLadies
          ? "border-l-[3.5px] border-l-ladies-border"
          : "border-l-[3.5px] border-l-primary"
        : isLadies
        ? "border-r-[3.5px] border-r-ladies-border"
        : "border-r-[3.5px] border-r-primary"
      : "";

  return (
    <button
      type="button"
      disabled={isBooked}
      aria-disabled={isBooked}
      aria-pressed={selected}
      aria-label={`Seat ${seat.number}${seat.isWindow ? ", Window" : ""}, ${statusText}`}
      onClick={() => onToggle(seat)}
      className={clsx(
        "relative flex h-11 min-w-[44px] w-full items-center justify-center rounded-seat text-sm font-bold transition-all duration-150 select-none",
        isBooked &&
          "bg-booked text-booked-text border border-transparent line-through cursor-not-allowed",
        !isBooked &&
          selected &&
          "bg-primary text-white border border-primary shadow-seat scale-[1.02]",
        !isBooked &&
          !selected &&
          isLadies &&
          "bg-ladies text-ladies-text border border-ladies-border hover:brightness-95 active:scale-95",
        !isBooked &&
          !selected &&
          !isLadies &&
          "bg-surface text-ink border border-primary/55 hover:border-primary hover:bg-primary-soft/50 active:scale-95",
        windowBorderClass
      )}
    >
      <span>{seat.number}</span>
      {isLadies && !isBooked && !selected && (
        <span className="sr-only"> (Ladies reserved)</span>
      )}
    </button>
  );
}
