import React from "react";
import { Home, Ticket, Navigation, Bot, Settings } from "lucide-react";
import { BottomNav, PhoneShell } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";

export function PassengerLayout({
  children,
  hideBottomNav = false,
}: {
  children: React.ReactNode;
  hideBottomNav?: boolean;
}) {
  const { t } = useTranslation();
  const unreadCount = useAppStore(
    (s) => s.notifications.filter((n) => !n.read).length
  );

  const navItems = [
    { to: "/home", label: t("nav.home"), icon: <Home className="h-5 w-5" /> },
    { to: "/tickets", label: t("nav.tickets"), icon: <Ticket className="h-5 w-5" /> },
    { to: "/track", label: t("nav.tracking"), icon: <Navigation className="h-5 w-5" /> },
    { to: "/assistant", label: t("nav.assistant"), icon: <Bot className="h-5 w-5" /> },
    {
      to: "/settings",
      label: t("nav.settings"),
      icon: <Settings className="h-5 w-5" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  return (
    <PhoneShell
      mode="passenger"
      bottomNav={hideBottomNav ? undefined : <BottomNav items={navItems} variant="passenger" />}
    >
      {children}
    </PhoneShell>
  );
}
