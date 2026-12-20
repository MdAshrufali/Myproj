import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Smartphone, ShieldCheck, CarFront, Moon, Sun, Globe } from "lucide-react";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import { BrandWordmark } from "./FeedbackStates";
import clsx from "clsx";

export function PhoneShell({
  children,
  bottomNav,
  mode = "passenger",
}: {
  children: React.ReactNode;
  bottomNav?: React.ReactNode;
  mode?: "passenger" | "driver";
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const darkMode = useAppStore((s) => s.darkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  const { i18n } = useTranslation();

  const isDriver = location.pathname.startsWith("/driver");
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <div className="min-h-screen w-full bg-app flex flex-col items-center justify-center sm:py-5 sm:px-4">
      {/* Desktop Portal Switcher Bar (hidden on narrow mobile screens so mobile stays pure 390x844) */}
      <div className="mb-3 hidden w-full max-w-[460px] items-center justify-between gap-2 rounded-pill border border-line bg-surface/90 px-3 py-1.5 shadow-card backdrop-blur-md sm:flex">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => navigate("/home")}
            className={clsx(
              "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] font-bold transition",
              !isDriver && !isAdmin
                ? "bg-primary text-white shadow-sm"
                : "text-muted hover:text-ink"
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Passenger
          </button>
          <button
            type="button"
            onClick={() => navigate("/driver/login")}
            className={clsx(
              "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] font-bold transition",
              isDriver
                ? "bg-navy text-white shadow-sm"
                : "text-muted hover:text-ink"
            )}
          >
            <CarFront className="h-3.5 w-3.5" />
            Driver
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/login")}
            className={clsx(
              "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] font-bold transition",
              isAdmin
                ? "bg-primary text-white shadow-sm"
                : "text-muted hover:text-ink"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => i18n.changeLanguage(i18n.language === "en" ? "te" : "en")}
            aria-label="Toggle language"
            className="inline-flex items-center gap-1 rounded-pill px-2 py-1 text-[11px] font-bold text-muted hover:bg-primary-soft hover:text-primary"
          >
            <Globe className="h-3.5 w-3.5" />
            {i18n.language === "en" ? "EN" : "తె"}
          </button>
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-primary-soft hover:text-primary"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Centered Mobile-First Phone Frame (390x844 on desktop, full viewport on mobile) */}
      <div
        className={clsx(
          "relative flex w-full flex-col overflow-hidden bg-app",
          "min-h-screen sm:min-h-0 sm:h-[844px] sm:w-[390px] sm:rounded-[38px] sm:border-[6px] sm:border-navy/90 sm:shadow-phone"
        )}
      >
        {/* Subtle Phone Top Status Strip on Desktop */}
        <div
          className={clsx(
            "hidden sm:flex items-center justify-between px-6 py-1.5 text-[11px] font-bold text-white/95 shrink-0",
            mode === "driver" ? "bg-navy-dark" : "bg-primary-dark"
          )}
        >
          <span>9:41</span>
          <BrandWordmark size="sm" />
          <span>5G · 100%</span>
        </div>

        {/* Scrollable Screen Content */}
        <div className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
          {children}
        </div>

        {/* Optional Bottom Navigation */}
        {bottomNav}
      </div>
    </div>
  );
}
