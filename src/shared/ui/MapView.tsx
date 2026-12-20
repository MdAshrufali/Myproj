import React, { useState } from "react";
import { Bus, MapPin, Navigation, Plus, Minus, LocateFixed } from "lucide-react";
import clsx from "clsx";

export interface MapMarker {
  id: string;
  label: string;
  sublabel?: string;
  lat: number;
  lng: number;
  type: "bus" | "stop" | "user" | "sos";
  status?: "On Time" | "Delayed" | "Active";
  etaMinutes?: number;
}

export interface MapViewProps {
  markers: MapMarker[];
  routePoints?: Array<{ lat: number; lng: number }>;
  highlightBubble?: string;
  heightClass?: string;
  selectedMarkerId?: string;
  onMarkerClick?: (marker: MapMarker) => void;
  className?: string;
}

// Bounding box covering Andhra Pradesh & Telangana corridor (Hyderabad -> Tirupati -> Visakhapatnam)
// Or dynamically computed from markers so both local city views and statewide fleet views fit neatly!
function projectPoints(
  points: Array<{ lat: number; lng: number }>
): (lat: number, lng: number) => { x: number; y: number } {
  if (points.length === 0) {
    return () => ({ x: 50, y: 50 });
  }
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const latSpan = Math.max(maxLat - minLat, 0.04);
  const lngSpan = Math.max(maxLng - minLng, 0.04);

  return (lat: number, lng: number) => {
    const x = 14 + ((lng - minLng) / lngSpan) * 72;
    const y = 84 - ((lat - minLat) / latSpan) * 68;
    return { x, y };
  };
}

export function MapView({
  markers,
  routePoints = [],
  highlightBubble,
  heightClass = "h-64",
  selectedMarkerId,
  onMarkerClick,
  className,
}: MapViewProps) {
  const [zoom, setZoom] = useState(1);
  const [activeId, setActiveId] = useState<string | null>(selectedMarkerId ?? null);

  const allPoints = [...markers.map((m) => ({ lat: m.lat, lng: m.lng })), ...routePoints];
  const project = projectPoints(allPoints);

  const pathD =
    routePoints.length > 1
      ? routePoints
          .map((pt, idx) => {
            const { x, y } = project(pt.lat, pt.lng);
            return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
          })
          .join(" ")
      : "";

  const activeMarker = markers.find((m) => m.id === (selectedMarkerId ?? activeId));

  return (
    <div
      className={clsx(
        "relative w-full overflow-hidden rounded-card-lg border border-line bg-primary-soft/50 shadow-card select-none",
        heightClass,
        className
      )}
      role="region"
      aria-label="Interactive transit map"
    >
      {/* Vector Transit Map Canvas */}
      <div
        className="relative h-full w-full transition-transform duration-300"
        style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full text-primary"
          aria-hidden="true"
        >
          {/* Subtle terrain & road grid */}
          <rect x="0" y="0" width="100" height="100" className="fill-app" />
          <path
            d="M0 20 Q 35 16, 65 24 T 100 20 M0 50 Q 30 58, 70 46 T 100 52 M0 80 Q 40 72, 75 82 T 100 78"
            fill="none"
            className="stroke-surface"
            strokeWidth="2.4"
          />
          <path
            d="M18 0 Q 22 40, 15 100 M52 0 Q 48 50, 58 100 M84 0 Q 88 45, 78 100"
            fill="none"
            className="stroke-surface"
            strokeWidth="2.2"
          />
          {/* Water/river accent */}
          <path
            d="M0 64 C 25 60, 45 70, 72 62 C 85 58, 95 62, 100 65"
            fill="none"
            className="stroke-primary/15"
            strokeWidth="4"
          />
          {/* Grid lines */}
          <g className="stroke-line/60" strokeWidth="0.35">
            <line x1="25" y1="0" x2="25" y2="100" />
            <line x1="50" y1="0" x2="50" y2="100" />
            <line x1="75" y1="0" x2="75" y2="100" />
            <line x1="0" y1="25" x2="100" y2="25" />
            <line x1="0" y1="50" x2="100" y2="50" />
            <line x1="0" y1="75" x2="100" y2="75" />
          </g>

          {/* Route Polyline */}
          {pathD && (
            <>
              <path
                d={pathD}
                fill="none"
                className="stroke-primary/25"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={pathD}
                fill="none"
                className="stroke-primary"
                strokeWidth="1.4"
                strokeDasharray="2.5 2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>

        {/* Interactive Markers */}
        {markers.map((marker) => {
          const { x, y } = project(marker.lat, marker.lng);
          const isSelected = (selectedMarkerId ?? activeId) === marker.id;

          return (
            <button
              key={marker.id}
              type="button"
              onClick={() => {
                setActiveId(marker.id);
                onMarkerClick?.(marker);
              }}
              aria-label={`${marker.label}${marker.sublabel ? `, ${marker.sublabel}` : ""}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
            >
              {marker.type === "bus" && (
                <div className="relative flex flex-col items-center">
                  {highlightBubble && (
                    <div className="mb-1.5 whitespace-nowrap rounded-pill bg-surface px-2.5 py-1 text-[11px] font-bold text-ink shadow-card border border-line">
                      {highlightBubble}
                    </div>
                  )}
                  <span
                    className={clsx(
                      "flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-seat transition-transform",
                      marker.status === "Delayed"
                        ? "bg-warning text-white"
                        : "bg-primary text-white",
                      isSelected && "scale-115 ring-4 ring-primary/30"
                    )}
                  >
                    <Bus className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              )}

              {marker.type === "stop" && (
                <div className="flex flex-col items-center">
                  <span
                    className={clsx(
                      "flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform",
                      isSelected
                        ? "bg-primary text-white scale-110"
                        : "bg-surface text-primary border-primary"
                    )}
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 rounded bg-surface/90 px-1.5 py-0.5 text-[10px] font-semibold text-ink shadow-sm">
                    {marker.label}
                  </span>
                </div>
              )}

              {marker.type === "user" && (
                <div className="relative flex items-center justify-center">
                  <span className="absolute h-8 w-8 rounded-full bg-primary/25 animate-pulse-ring" />
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow">
                    <Navigation className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              )}

              {marker.type === "sos" && (
                <div className="relative flex items-center justify-center">
                  <span className="absolute h-10 w-10 rounded-full bg-danger/35 animate-pulse-ring" />
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-danger text-white shadow">
                    <span className="text-[9px] font-extrabold">SOS</span>
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Zoom & Recenter Controls */}
      <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))}
          aria-label="Zoom in map"
          className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-line bg-surface/95 text-ink shadow-sm hover:bg-primary-soft"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
          aria-label="Zoom out map"
          className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-line bg-surface/95 text-ink shadow-sm hover:bg-primary-soft"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          aria-label="Reset map zoom"
          className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-line bg-surface/95 text-primary shadow-sm hover:bg-primary-soft"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>

      {/* Selected Marker Info Pill */}
      {activeMarker && (
        <div className="absolute bottom-2.5 left-2.5 right-14 rounded-[14px] border border-line bg-surface/95 px-3 py-2 shadow-card backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-ink">{activeMarker.label}</p>
              {activeMarker.sublabel && (
                <p className="truncate text-[11px] text-muted">{activeMarker.sublabel}</p>
              )}
            </div>
            {typeof activeMarker.etaMinutes === "number" && (
              <span className="shrink-0 rounded-pill bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
                {activeMarker.etaMinutes} min
              </span>
            )}
          </div>
        </div>
      )}

      {/* Map Attribution */}
      <span className="pointer-events-none absolute bottom-1 right-2 text-[9px] font-medium text-muted/80">
        Smart APSRTC GeoGrid
      </span>
    </div>
  );
}
