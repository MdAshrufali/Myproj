import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Check } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import {
  Card,
  ErrorState,
  Header,
  MapView,
  PageTransition,
  Skeleton,
} from "../../shared/ui";
import { api } from "../../shared/api/client";
import { useQuery } from "../../shared/api/query";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import { BusStop } from "../../shared/types";

export function NearbyStopsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const search = useAppStore((s) => s.search);
  const setSearch = useAppStore((s) => s.setSearch);
  const addToast = useAppStore((s) => s.addToast);
  const [selectedStopId, setSelectedStopId] = useState<string>("stop-1");

  const { data: stops, isLoading, isError, refetch } = useQuery({
    queryKey: ["stops"],
    queryFn: () => api.getStops(),
  });

  const handleChooseStop = (stop: BusStop) => {
    setSearch({ boardingStop: stop.name });
    addToast(`Boarding point set to ${stop.name}`, "success");
    navigate("/home");
  };

  const markers = [
    {
      id: "user-pos",
      label: "Your Location",
      lat: 17.386,
      lng: 78.485,
      type: "user" as const,
    },
    ...(stops ?? []).map((s) => ({
      id: s.id,
      label: s.name,
      sublabel: `${s.distanceKm} km · Next bus in ${s.nextBusMin} min`,
      lat: s.lat,
      lng: s.lng,
      type: "stop" as const,
      etaMinutes: s.nextBusMin,
    })),
  ];

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header title={t("stops.title")} subtitle={t("stops.subtitle")} />

        <div className="flex-1 space-y-4 px-4 py-4">
          {isLoading && <Skeleton className="h-56 w-full" />}

          {isError && (
            <ErrorState
              title={t("common.errorTitle")}
              description={t("common.errorDesc")}
              onRetry={refetch}
            />
          )}

          {!isLoading && !isError && stops && (
            <>
              <MapView
                markers={markers}
                selectedMarkerId={selectedStopId}
                onMarkerClick={(m) => setSelectedStopId(m.id)}
                heightClass="h-56"
              />

              <div className="space-y-2.5">
                {stops.map((stop) => {
                  const isCurrent = search.boardingStop === stop.name;
                  return (
                    <Card
                      key={stop.id}
                      interactive
                      padding="sm"
                      onClick={() => handleChooseStop(stop)}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-primary-soft text-primary">
                          <MapPin className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-ink">{stop.name}</h3>
                          <p className="text-xs text-muted">
                            {stop.area} · {stop.routesCount} routes
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-primary">
                          {stop.distanceKm} km
                        </span>
                        {isCurrent && (
                          <div className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold text-success block">
                            <Check className="h-3 w-3" /> Selected
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
