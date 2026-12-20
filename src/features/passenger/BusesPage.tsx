import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Scale, Check, Sparkles } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import {
  BusCard,
  BusListSkeleton,
  Button,
  EmptyState,
  ErrorState,
  Header,
  PageTransition,
  Sheet,
} from "../../shared/ui";
import { api } from "../../shared/api/client";
import { useQuery } from "../../shared/api/query";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import { BusService } from "../../shared/types";

export function BusesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const search = useAppStore((s) => s.search);
  const selectBus = useAppStore((s) => s.selectBus);
  const [compareOpen, setCompareOpen] = useState(false);

  const { data: buses, isLoading, isError, refetch } = useQuery({
    queryKey: ["buses", search.from, search.to],
    queryFn: () => api.getBuses(search.from, search.to),
  });

  const handleSelectBus = (bus: BusService) => {
    selectBus(bus.id);
    navigate(`/buses/${bus.id}/seats`);
  };

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col pb-5">
        <Header
          title={t("buses.title")}
          subtitle={`${search.from} → ${search.to} · ${search.date}`}
        />

        <div className="flex-1 space-y-3 px-4 pt-4">
          {isLoading && <BusListSkeleton />}

          {isError && (
            <ErrorState
              title={t("common.errorTitle")}
              description={t("common.errorDesc")}
              onRetry={refetch}
            />
          )}

          {!isLoading && !isError && (!buses || buses.length === 0) && (
            <EmptyState
              title={t("common.noResults")}
              action={
                <Button size="sm" onClick={() => navigate("/home")}>
                  {t("common.back")}
                </Button>
              }
            />
          )}

          {!isLoading &&
            !isError &&
            buses &&
            buses.map((bus) => (
              <BusCard
                key={bus.id}
                bus={bus}
                highlighted={bus.name === "Super Luxury"}
                onSelect={handleSelectBus}
              />
            ))}

          {!isLoading && !isError && buses && buses.length > 0 && (
            <div className="pt-2">
              <Button
                variant="primary"
                fullWidth
                leftIcon={<Scale className="h-4 w-4" />}
                onClick={() => setCompareOpen(true)}
              >
                {t("buses.compareFares")}
              </Button>
            </div>
          )}
        </div>

        {/* Fare Comparison Sheet */}
        <Sheet
          open={compareOpen}
          onClose={() => setCompareOpen(false)}
          title={t("buses.comparisonTitle")}
        >
          <div className="space-y-3">
            {(buses ?? []).map((bus) => (
              <div
                key={bus.id}
                className="rounded-card border border-line bg-surface-subtle p-3.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-ink">{bus.name}</h3>
                    <p className="text-xs text-muted">
                      {bus.duration} · {bus.onTimePct}% {t("common.onTime")}
                    </p>
                  </div>
                  <span className="text-base font-extrabold text-primary">
                    ₹{bus.fare}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {bus.amenities.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 rounded-pill bg-surface px-2 py-0.5 text-[11px] font-medium text-ink border border-line"
                    >
                      <Check className="h-3 w-3 text-success" />
                      {a}
                    </span>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Score: {bus.aiScore}/100
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCompareOpen(false);
                      handleSelectBus(bus);
                    }}
                    className="font-bold text-primary underline underline-offset-4"
                  >
                    {t("buses.selectBus")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Sheet>
      </PageTransition>
    </PassengerLayout>
  );
}
