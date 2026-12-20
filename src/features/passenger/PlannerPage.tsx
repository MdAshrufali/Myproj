import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bus, MapPin, Sparkles, ArrowRight } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { BusCard, Button, Card, Header, Input, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import { BusService } from "../../shared/types";
import clsx from "clsx";

export function PlannerPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const search = useAppStore((s) => s.search);
  const setSearch = useAppStore((s) => s.setSearch);
  const buses = useAppStore((s) => s.buses);
  const selectBus = useAppStore((s) => s.selectBus);

  const [priority, setPriority] = useState<"balanced" | "cheapest" | "fastest">(
    "balanced"
  );

  const sortedBuses = [...buses].sort((a, b) => {
    if (priority === "cheapest") return a.fare - b.fare;
    if (priority === "fastest") return a.etaMinutes - b.etaMinutes;
    return b.aiScore - a.aiScore;
  });

  const handlePickOption = (bus: BusService) => {
    selectBus(bus.id);
    navigate(`/buses/${bus.id}/seats`);
  };

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header title={t("planner.title")} subtitle="AI Route Optimization" />

        <div className="flex-1 space-y-4 px-4 py-4">
          <Card className="space-y-3">
            <Input
              label={t("home.from")}
              value={search.from}
              onChange={(e) => setSearch({ from: e.target.value })}
              leftIcon={<Bus className="h-4 w-4" />}
            />
            <Input
              label={t("home.to")}
              value={search.to}
              onChange={(e) => setSearch({ to: e.target.value })}
              leftIcon={<MapPin className="h-4 w-4" />}
            />

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {(
                [
                  { id: "balanced", label: "AI Best" },
                  { id: "cheapest", label: "Lowest Fare" },
                  { id: "fastest", label: "Fastest" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPriority(tab.id)}
                  className={clsx(
                    "min-h-[38px] rounded-[12px] text-xs font-bold transition",
                    priority === tab.id
                      ? "bg-primary text-white shadow-sm"
                      : "bg-surface-subtle text-muted hover:text-ink"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </Card>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <Sparkles className="h-4 w-4 text-primary" />
                {t("planner.bestOptions")}
              </h2>
            </div>

            {sortedBuses.map((bus, idx) => (
              <BusCard
                key={bus.id}
                bus={bus}
                highlighted={idx === 0}
                onSelect={handlePickOption}
              />
            ))}
          </div>

          <Button
            variant="outline"
            fullWidth
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate("/buses")}
          >
            {t("planner.viewMore")}
          </Button>
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
