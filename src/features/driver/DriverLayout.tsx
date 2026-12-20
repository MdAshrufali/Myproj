import React from "react";
import { LayoutDashboard, Map, Signal, History, ShieldAlert } from "lucide-react";
import { BottomNav, PhoneShell } from "../../shared/ui";
import { useTranslation } from "../../i18n";

export function DriverLayout({
  children,
  hideBottomNav = false,
}: {
  children: React.ReactNode;
  hideBottomNav?: boolean;
}) {
  const { t } = useTranslation();

  const items = [
    {
      to: "/driver/dashboard",
      label: t("driver.tabs.dashboard"),
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      to: "/driver/gps",
      label: t("driver.tabs.gps"),
      icon: <Map className="h-5 w-5" />,
    },
    {
      to: "/driver/gps-status",
      label: t("driver.tabs.status"),
      icon: <Signal className="h-5 w-5" />,
    },
    {
      to: "/driver/history",
      label: t("driver.tabs.history"),
      icon: <History className="h-5 w-5" />,
    },
    {
      to: "/driver/sos",
      label: t("driver.tabs.sos"),
      icon: <ShieldAlert className="h-5 w-5 text-danger" />,
    },
  ];

  return (
    <PhoneShell
      mode="driver"
      bottomNav={hideBottomNav ? undefined : <BottomNav items={items} variant="driver" />}
    >
      {children}
    </PhoneShell>
  );
}
