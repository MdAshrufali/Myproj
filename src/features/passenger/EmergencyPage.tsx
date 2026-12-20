import React, { useState } from "react";
import {
  PhoneCall,
  Hospital,
  Shield,
  Share2,
  Users,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { Card, Header, PageTransition, Sheet } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function EmergencyPage() {
  const { t } = useTranslation();
  const triggerSos = useAppStore((s) => s.triggerSos);
  const addToast = useAppStore((s) => s.addToast);
  const search = useAppStore((s) => s.search);

  const [sosTriggered, setSosTriggered] = useState(false);
  const [activeSheet, setActiveSheet] = useState<
    null | "hospitals" | "police" | "contacts"
  >(null);

  const handleSos = () => {
    triggerSos({
      source: "Passenger",
      sourceId: "PASS-MOBILE",
      busCode: "AP 39 Z 1234",
      route: `${search.from} → ${search.to}`,
      reason: "Passenger Emergency SOS Button Pressed",
      locationLabel: `${search.boardingStop} Corridor`,
    });
    setSosTriggered(true);
    addToast(t("emergency.sosSent"), "error");
  };

  const handleShareLocation = async () => {
    const coords = "17.3850° N, 78.4867° E (Smart APSRTC Corridor)";
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(coords);
      }
    } catch {
      // Ignore clipboard failure in non-HTTPS contexts
    }
    addToast(`Live coordinates copied: ${coords}`, "success");
  };

  const tiles = [
    {
      label: t("emergency.hospitals"),
      icon: <Hospital className="h-5 w-5 text-danger" />,
      onClick: () => setActiveSheet("hospitals"),
    },
    {
      label: t("emergency.police"),
      icon: <Shield className="h-5 w-5 text-primary" />,
      onClick: () => setActiveSheet("police"),
    },
    {
      label: t("emergency.shareLocation"),
      icon: <Share2 className="h-5 w-5 text-success" />,
      onClick: () => void handleShareLocation(),
    },
    {
      label: t("emergency.contacts"),
      icon: <Users className="h-5 w-5 text-warning" />,
      onClick: () => setActiveSheet("contacts"),
    },
  ];

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          variant="danger"
          title={t("emergency.title")}
          subtitle="24×7 Smart APSRTC Safety Desk"
        />

        <div className="flex-1 space-y-5 px-4 py-5">
          {/* Large Pulsing SOS Button */}
          <Card className="flex flex-col items-center py-6 text-center">
            <div className="relative flex items-center justify-center">
              <span className="absolute h-36 w-36 rounded-full bg-danger/25 animate-pulse-ring" />
              <button
                type="button"
                onClick={handleSos}
                className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full bg-header-danger text-white shadow-xl transition active:scale-95"
              >
                {sosTriggered ? (
                  <CheckCircle2 className="h-9 w-9" />
                ) : (
                  <AlertTriangle className="h-9 w-9" />
                )}
                <span className="mt-1 text-lg font-extrabold tracking-wide">
                  SOS
                </span>
              </button>
            </div>

            <h2 className="mt-4 text-base font-extrabold text-ink">
              {t("emergency.sosTitle")}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-muted">
              {sosTriggered ? t("emergency.sosSent") : t("emergency.sosTap")}
            </p>
          </Card>

          {/* 4 Emergency Tiles */}
          <div className="grid grid-cols-2 gap-3">
            {tiles.map((tile) => (
              <button
                key={tile.label}
                type="button"
                onClick={tile.onClick}
                className="flex min-h-[76px] items-center gap-3 rounded-card border border-line bg-surface p-3.5 text-left shadow-card transition hover:border-primary/40"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-surface-subtle">
                  {tile.icon}
                </span>
                <span className="text-xs font-bold text-ink">{tile.label}</span>
              </button>
            ))}
          </div>

          {/* Call 108 Button */}
          <a
            href="tel:108"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-btn bg-danger px-6 text-base font-bold text-white shadow-lg transition hover:bg-danger-dark"
          >
            <PhoneCall className="h-5 w-5" />
            <span>{t("emergency.call108")}</span>
          </a>
        </div>

        <Sheet
          open={activeSheet !== null}
          onClose={() => setActiveSheet(null)}
          title={
            activeSheet === "hospitals"
              ? t("emergency.hospitals")
              : activeSheet === "police"
              ? t("emergency.police")
              : t("emergency.contacts")
          }
        >
          {activeSheet === "hospitals" && (
            <div className="space-y-2.5 text-xs">
              <div className="rounded-[14px] border border-line p-3">
                <p className="font-bold text-ink">Apollo Emergency Care</p>
                <p className="text-muted">1.4 km away · Open 24×7 · Trauma Unit</p>
              </div>
              <div className="rounded-[14px] border border-line p-3">
                <p className="font-bold text-ink">SVIMS Government Hospital</p>
                <p className="text-muted">2.1 km away · Tirupati Highway</p>
              </div>
            </div>
          )}

          {activeSheet === "police" && (
            <div className="space-y-2.5 text-xs">
              <div className="rounded-[14px] border border-line p-3">
                <p className="font-bold text-ink">RTC Traffic & Safety Outpost</p>
                <p className="text-muted">0.4 km · Dial 100 / 112</p>
              </div>
              <div className="rounded-[14px] border border-line p-3">
                <p className="font-bold text-ink">Highway Patrol Unit #14</p>
                <p className="text-muted">1.8 km · NH-44 Patrol</p>
              </div>
            </div>
          )}

          {activeSheet === "contacts" && (
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between rounded-[14px] border border-line p-3">
                <span className="font-bold text-ink">APSRTC Control Room</span>
                <span className="font-bold text-primary">0866-2570005</span>
              </div>
              <div className="flex justify-between rounded-[14px] border border-line p-3">
                <span className="font-bold text-ink">Women Safety Helpline</span>
                <span className="font-bold text-primary">181</span>
              </div>
              <div className="flex justify-between rounded-[14px] border border-line p-3">
                <span className="font-bold text-ink">National Emergency</span>
                <span className="font-bold text-danger">112</span>
              </div>
            </div>
          )}
        </Sheet>
      </PageTransition>
    </PassengerLayout>
  );
}
