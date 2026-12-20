import React from "react";
import { useNavigate } from "react-router-dom";
import { Bus, ShieldCheck, Navigation, Sparkles, Armchair, ArrowRight } from "lucide-react";
import { BrandWordmark, Button, PageTransition } from "../../shared/ui";
import { PassengerLayout } from "./PassengerLayout";
import { useTranslation } from "../../i18n";

export function WelcomePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const highlights = [
    { icon: <Navigation className="h-4 w-4" />, label: t("welcome.features.tracking") },
    { icon: <Sparkles className="h-4 w-4" />, label: t("welcome.features.aiEta") },
    { icon: <Armchair className="h-4 w-4" />, label: t("welcome.features.seats") },
    { icon: <ShieldCheck className="h-4 w-4" />, label: t("welcome.features.sos") },
  ];

  return (
    <PassengerLayout hideBottomNav>
      <PageTransition className="flex flex-1 flex-col bg-surface">
        {/* Top Blue Gradient Hero */}
        <div className="relative overflow-hidden bg-header-blue px-6 pt-10 pb-12 text-center text-white rounded-b-[32px] shadow-card">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-[24px] bg-white/15 backdrop-blur-sm border border-white/25 shadow-lg">
            <Bus className="h-10 w-10 text-accent-yellow" aria-hidden="true" />
          </div>

          <BrandWordmark size="lg" />
          <p className="mt-1.5 text-xs font-semibold text-white/85">
            {t("brand.tagline")}
          </p>

          <div className="mt-5 inline-flex items-center gap-1.5 rounded-pill bg-white/15 px-3.5 py-1.5 text-[11px] font-bold text-white border border-white/25">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-yellow" aria-hidden="true" />
            <span>{t("welcome.badge")}</span>
          </div>
        </div>

        {/* Onboarding Body */}
        <div className="flex flex-1 flex-col justify-between px-6 py-6">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              {t("welcome.heroTitle")}
            </h1>
            <p className="mt-1 text-sm font-medium text-muted">
              {t("welcome.heroSubtitle")}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5 text-left">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-[14px] border border-line bg-surface-subtle p-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-primary-soft text-primary">
                    {item.icon}
                  </span>
                  <span className="text-xs font-semibold text-ink leading-tight">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <Button
              size="lg"
              fullWidth
              onClick={() => navigate("/home")}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {t("welcome.getStarted")}
            </Button>

            <div className="flex items-center justify-center gap-5 pt-1 text-xs font-semibold text-muted">
              <button
                type="button"
                onClick={() => navigate("/driver/login")}
                className="min-h-[44px] px-2 hover:text-primary underline underline-offset-4"
              >
                {t("welcome.driverLogin")}
              </button>
              <span aria-hidden="true" className="text-line">|</span>
              <button
                type="button"
                onClick={() => navigate("/admin/login")}
                className="min-h-[44px] px-2 hover:text-primary underline underline-offset-4"
              >
                {t("welcome.adminLogin")}
              </button>
            </div>
          </div>
        </div>
      </PageTransition>
    </PassengerLayout>
  );
}
