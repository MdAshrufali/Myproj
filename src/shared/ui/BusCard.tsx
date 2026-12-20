import React from "react";
import { Bus, Clock, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { BusService } from "../types";
import { Card } from "./Card";
import { useTranslation } from "../../i18n";
import clsx from "clsx";

export interface BusCardProps {
  bus: BusService;
  onSelect: (bus: BusService) => void;
  highlighted?: boolean;
}

export function BusCard({ bus, onSelect, highlighted = false }: BusCardProps) {
  const { t } = useTranslation();

  const isDelayed = bus.status === "Delayed";
  const bookedCount = bus.seats.filter((s) => s.status === "booked").length;
  const availableCount = bus.totalSeats - bookedCount;

  return (
    <Card
      interactive
      onClick={() => onSelect(bus)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(bus);
        }
      }}
      className={clsx(
        "relative overflow-hidden",
        highlighted && "ring-2 ring-primary/40"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
            <Bus className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-sm font-bold text-ink">{bus.name}</h3>
              {bus.aiScore >= 92 && (
                <span className="inline-flex items-center gap-1 rounded-pill bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {t("buses.aiBest")}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs font-medium text-muted">
              {bus.departureTime} – {bus.arrivalTime} · {bus.duration}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-base font-extrabold text-primary">₹{bus.fare}</div>
          <div className="text-[11px] font-semibold text-success">
            {availableCount} {t("buses.seatsLeft")}
          </div>
          <div className="text-[10px] font-medium text-muted">
            {bookedCount}/{bus.totalSeats} booked
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-2.5 text-[11px]">
        <div className="flex items-center gap-1.5 text-muted">
          <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>{bus.layout} · {bus.code}</span>
        </div>

        <span
          className={clsx(
            "inline-flex items-center gap-1 rounded-pill px-2 py-0.5 font-semibold",
            isDelayed
              ? "bg-warning-soft text-warning"
              : "bg-success-soft text-success"
          )}
        >
          {isDelayed ? (
            <AlertCircle className="h-3 w-3" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          )}
          <span>
            {isDelayed ? `${t("common.delayed")} +${bus.delayMinutes}m` : t("common.onTime")}
          </span>
        </span>
      </div>
    </Card>
  );
}
