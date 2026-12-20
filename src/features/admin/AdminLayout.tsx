import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Bus,
  Route,
  CalendarClock,
  Ticket,
  Navigation,
  BarChart3,
  Bot,
  FileText,
  Settings,
  Users,
  ShieldAlert,
  Clock4,
  MessageSquareHeart,
  UserCog,
  Menu,
  X,
  Moon,
  Sun,
  Globe,
  LogOut,
  Smartphone,
  CarFront,
} from "lucide-react";
import { BrandWordmark, PageTransition } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { useTranslation } from "../../i18n";
import clsx from "clsx";

export function AdminLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const darkMode = useAppStore((s) => s.darkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  const logoutAdmin = useAppStore((s) => s.logoutAdmin);
  const activeSosCount = useAppStore(
    (s) => s.sosAlerts.filter((a) => a.status === "Active").length
  );

  const navItems = [
    { to: "/admin", end: true, label: t("admin.overview"), icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: "/admin/buses", label: t("admin.buses"), icon: <Bus className="h-4 w-4" /> },
    { to: "/admin/routes", label: t("admin.routes"), icon: <Route className="h-4 w-4" /> },
    { to: "/admin/schedule", label: t("admin.schedule"), icon: <CalendarClock className="h-4 w-4" /> },
    { to: "/admin/bookings", label: t("admin.bookings"), icon: <Ticket className="h-4 w-4" /> },
    { to: "/admin/tracking", label: t("admin.tracking"), icon: <Navigation className="h-4 w-4" /> },
    { to: "/admin/analytics", label: t("admin.analytics"), icon: <BarChart3 className="h-4 w-4" /> },
    { to: "/admin/copilot", label: t("admin.copilot"), icon: <Bot className="h-4 w-4" /> },
    { to: "/admin/reports", label: t("admin.reports"), icon: <FileText className="h-4 w-4" /> },
    { to: "/admin/drivers", label: t("admin.drivers"), icon: <Users className="h-4 w-4" /> },
    {
      to: "/admin/alerts",
      label: t("admin.alerts"),
      icon: <ShieldAlert className="h-4 w-4" />,
      badge: activeSosCount,
    },
    { to: "/admin/predictions", label: t("admin.predictions"), icon: <Clock4 className="h-4 w-4" /> },
    { to: "/admin/feedback", label: t("admin.feedback"), icon: <MessageSquareHeart className="h-4 w-4" /> },
    { to: "/admin/users", label: t("admin.users"), icon: <UserCog className="h-4 w-4" /> },
    { to: "/admin/settings", label: t("admin.settings"), icon: <Settings className="h-4 w-4" /> },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-header-navy text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-white/15">
            <Bus className="h-5 w-5 text-accent-yellow" />
          </span>
          <div>
            <BrandWordmark size="sm" />
            <p className="text-[10px] font-medium text-white/65">Operations Command</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav
        aria-label="Admin sidebar navigation"
        className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3 no-scrollbar"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              clsx(
                "flex min-h-[40px] items-center justify-between gap-2 rounded-[12px] px-3 py-2 text-xs font-semibold transition",
                isActive
                  ? "bg-primary text-white shadow-sm"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              )
            }
          >
            <span className="flex items-center gap-2.5 truncate">
              {item.icon}
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.badge === "number" && item.badge > 0 && (
              <span className="rounded-full bg-danger px-2 py-0.5 text-[10px] font-extrabold text-white">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => navigate("/home")}
            className="flex min-h-[36px] items-center justify-center gap-1 rounded-[10px] bg-white/10 text-[11px] font-semibold text-white hover:bg-white/20"
          >
            <Smartphone className="h-3.5 w-3.5" />
            Passenger
          </button>
          <button
            type="button"
            onClick={() => navigate("/driver/login")}
            className="flex min-h-[36px] items-center justify-center gap-1 rounded-[10px] bg-white/10 text-[11px] font-semibold text-white hover:bg-white/20"
          >
            <CarFront className="h-3.5 w-3.5" />
            Driver
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            logoutAdmin();
            navigate("/admin/login");
          }}
          className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-[10px] border border-white/15 text-xs font-semibold text-white/85 hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-app text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-navy/60 backdrop-blur-[2px]"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-line bg-surface text-ink lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-ink">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeSosCount > 0 && (
              <button
                type="button"
                onClick={() => navigate("/admin/alerts")}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-pill bg-danger px-3 py-1 text-xs font-bold text-white shadow animate-pulse"
              >
                <ShieldAlert className="h-4 w-4" />
                {activeSosCount} Live SOS
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                i18n.changeLanguage(i18n.language === "en" ? "te" : "en")
              }
              className="inline-flex min-h-[38px] items-center gap-1 rounded-[12px] border border-line bg-surface px-2.5 text-xs font-bold text-ink hover:bg-primary-soft"
            >
              <Globe className="h-3.5 w-3.5 text-primary" />
              {i18n.language === "en" ? "EN" : "తెలుగు"}
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="flex h-9 w-9 items-center justify-center rounded-[12px] border border-line bg-surface text-ink hover:bg-primary-soft"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden sm:flex items-center gap-2 rounded-pill border border-line bg-surface-subtle px-3 py-1.5 text-xs font-bold text-ink">
              <span className="h-2 w-2 rounded-full bg-success" />
              Admin
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
