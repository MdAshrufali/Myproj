import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bus, KeyRound, UserCheck, ArrowLeft } from "lucide-react";
import { DriverLayout } from "./DriverLayout";
import { BrandWordmark, Button, Card, Input, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function DriverLoginPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const loginDriver = useAppStore((s) => s.loginDriver);
  const addToast = useAppStore((s) => s.addToast);

  const [driverId, setDriverId] = useState("DRV-1042");
  const [password, setPassword] = useState("apsrtc123");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverId.trim() || password.trim().length < 4) {
      setError("Enter valid Driver ID and password (min 4 chars)");
      return;
    }
    loginDriver(driverId.trim().toUpperCase());
    addToast(`Signed in as ${driverId.trim().toUpperCase()}`, "success");
    navigate("/driver/dashboard");
  };

  return (
    <DriverLayout hideBottomNav>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <div className="bg-header-navy px-5 pt-6 pb-10 text-white rounded-b-[28px] shadow-card">
          <button
            type="button"
            onClick={() => navigate("/welcome")}
            className="mb-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" />
            Passenger App
          </button>

          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-[20px] bg-white/10 border border-white/20">
              <Bus className="h-8 w-8 text-accent-yellow" />
            </div>
            <BrandWordmark size="md" />
            <h1 className="mt-2 text-lg font-extrabold">{t("driver.loginTitle")}</h1>
            <p className="text-xs text-white/75">APSRTC Fleet Crew Portal</p>
          </div>
        </div>

        <div className="flex-1 px-4 py-6">
          <Card className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <Input
                label={t("driver.driverId")}
                value={driverId}
                onChange={(e) => {
                  setDriverId(e.target.value);
                  setError("");
                }}
                leftIcon={<UserCheck className="h-4 w-4" />}
                placeholder="DRV-1042"
                required
              />

              <Input
                label={t("driver.password")}
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                leftIcon={<KeyRound className="h-4 w-4" />}
                placeholder="••••••"
                error={error}
                required
              />

              <Button type="submit" size="lg" fullWidth>
                {t("driver.loginBtn")}
              </Button>
            </form>

            <p className="text-center text-[11px] text-muted">
              Demo credentials pre-filled: <span className="font-bold text-ink">DRV-1042</span> /{" "}
              <span className="font-bold text-ink">apsrtc123</span>
            </p>
          </Card>
        </div>
      </PageTransition>
    </DriverLayout>
  );
}
