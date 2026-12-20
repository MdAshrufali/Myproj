import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Globe,
  Moon,
  Bell,
  Sliders,
  HelpCircle,
  Info,
  ChevronRight,
  ShieldCheck,
  CarFront,
} from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { Card, Header, PageTransition, Sheet } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-primary" : "bg-booked"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export function SettingsPage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const darkMode = useAppStore((s) => s.darkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  const alertsEnabled = useAppStore((s) => s.alertsEnabled);
  const windowSeatPref = useAppStore((s) => s.windowSeatPref);
  const ladiesAlertPref = useAppStore((s) => s.ladiesAlertPref);
  const setPreference = useAppStore((s) => s.setPreference);

  const [sheet, setSheet] = useState<null | "prefs" | "help" | "about">(null);

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          title={t("settings.title")}
          subtitle={t("settings.noAccountNote")}
          showBack={false}
        />

        <div className="flex-1 space-y-4 px-4 py-4">
          {/* Language & Theme */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-3 min-h-[44px]">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-primary-soft text-primary">
                  <Globe className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{t("settings.language")}</p>
                  <p className="text-[11px] text-muted">English / తెలుగు</p>
                </div>
              </div>
              <div className="flex rounded-[12px] border border-line bg-surface-subtle p-0.5">
                <button
                  type="button"
                  onClick={() => i18n.changeLanguage("en")}
                  className={`rounded-[10px] px-2.5 py-1.5 text-xs font-bold ${
                    i18n.language === "en"
                      ? "bg-primary text-white"
                      : "text-muted"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => i18n.changeLanguage("te")}
                  className={`rounded-[10px] px-2.5 py-1.5 text-xs font-bold ${
                    i18n.language === "te"
                      ? "bg-primary text-white"
                      : "text-muted"
                  }`}
                >
                  తెలుగు
                </button>
              </div>
            </div>

            <div className="border-t border-line/60 pt-3 flex items-center justify-between gap-3 min-h-[44px]">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-primary-soft text-primary">
                  <Moon className="h-4 w-4" />
                </span>
                <span className="text-sm font-bold text-ink">{t("settings.darkMode")}</span>
              </div>
              <ToggleSwitch
                checked={darkMode}
                onChange={toggleDarkMode}
                label={t("settings.darkMode")}
              />
            </div>

            <div className="border-t border-line/60 pt-3 flex items-center justify-between gap-3 min-h-[44px]">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-primary-soft text-primary">
                  <Bell className="h-4 w-4" />
                </span>
                <span className="text-sm font-bold text-ink">
                  {t("settings.notifications")}
                </span>
              </div>
              <ToggleSwitch
                checked={alertsEnabled}
                onChange={(v) => setPreference("alertsEnabled", v)}
                label={t("settings.notifications")}
              />
            </div>
          </Card>

          {/* Preferences, Help & About */}
          <Card padding="none" className="divide-y divide-line/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setSheet("prefs")}
              className="flex min-h-[54px] w-full items-center justify-between px-4 text-left hover:bg-surface-subtle"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-ink">
                <Sliders className="h-4 w-4 text-primary" />
                {t("settings.travelPrefs")}
              </span>
              <ChevronRight className="h-4 w-4 text-muted" />
            </button>

            <button
              type="button"
              onClick={() => setSheet("help")}
              className="flex min-h-[54px] w-full items-center justify-between px-4 text-left hover:bg-surface-subtle"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-ink">
                <HelpCircle className="h-4 w-4 text-primary" />
                {t("settings.help")}
              </span>
              <ChevronRight className="h-4 w-4 text-muted" />
            </button>

            <button
              type="button"
              onClick={() => setSheet("about")}
              className="flex min-h-[54px] w-full items-center justify-between px-4 text-left hover:bg-surface-subtle"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-ink">
                <Info className="h-4 w-4 text-primary" />
                {t("settings.about")}
              </span>
              <ChevronRight className="h-4 w-4 text-muted" />
            </button>
          </Card>

          {/* Portal Links (Driver & Admin, NO passenger logout) */}
          <Card padding="sm" className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
              {t("settings.switchPortal")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate("/driver/login")}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-line bg-surface-subtle text-xs font-bold text-ink hover:border-primary"
              >
                <CarFront className="h-4 w-4 text-primary" />
                {t("welcome.driverLogin")}
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/login")}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-line bg-surface-subtle text-xs font-bold text-ink hover:border-primary"
              >
                <ShieldCheck className="h-4 w-4 text-primary" />
                {t("welcome.adminLogin")}
              </button>
            </div>
          </Card>
        </div>

        <Sheet
          open={sheet !== null}
          onClose={() => setSheet(null)}
          title={
            sheet === "prefs"
              ? t("settings.travelPrefs")
              : sheet === "help"
              ? t("settings.help")
              : t("settings.about")
          }
        >
          {sheet === "prefs" && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-ink">Prefer Window Seats</p>
                  <p className="text-muted">Highlight outer edge seats automatically</p>
                </div>
                <ToggleSwitch
                  checked={windowSeatPref}
                  onChange={(v) => setPreference("windowSeatPref", v)}
                  label="Prefer Window Seats"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-ink">Ladies Seat Protection</p>
                  <p className="text-muted">Enforce validation on purple reserved seats</p>
                </div>
                <ToggleSwitch
                  checked={ladiesAlertPref}
                  onChange={(v) => setPreference("ladiesAlertPref", v)}
                  label="Ladies Seat Protection"
                />
              </div>
            </div>
          )}

          {sheet === "help" && (
            <div className="space-y-3 text-xs text-muted">
              <p>
                <strong className="text-ink">Do I need an account to book?</strong>
                <br />
                No! Smart APSRTC is free for every passenger with zero login required.
              </p>
              <p>
                <strong className="text-ink">24×7 Toll-Free Support:</strong> 1800-425-0099
              </p>
            </div>
          )}

          {sheet === "about" && (
            <div className="space-y-2 text-xs text-muted">
              <p className="font-bold text-ink">
                Smart APSRTC — AI-Driven Intelligent Decision Support Framework for Public Transportation Management
              </p>
              <p>
                Integrates live passenger booking & GPS tracking, driver telemetry & SOS safety, and AI-powered fleet operations analytics.
              </p>
            </div>
          )}
        </Sheet>
      </PageTransition>
    </PassengerLayout>
  );
}
