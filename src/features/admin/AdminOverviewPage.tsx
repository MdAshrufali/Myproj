import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bus,
  Activity,
  Ticket,
  AlertTriangle,
  Bot,
  Send,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { AdminLayout } from "./AdminLayout";
import { Button, Card, MapView } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { api } from "../../shared/api/client";
import { useQuery } from "../../shared/api/query";
import { ROUTE_CORRIDOR_POINTS } from "../../shared/api/fixtures";

export function AdminOverviewPage() {
  const navigate = useNavigate();
  const buses = useAppStore((s) => s.buses);
  const bookings = useAppStore((s) => s.bookings);
  const sosAlerts = useAppStore((s) => s.sosAlerts);
  const updateSosStatus = useAppStore((s) => s.updateSosStatus);

  const { data: overview } = useQuery({
    queryKey: ["admin-overview", buses.length, bookings.length],
    queryFn: () => api.getAdminOverview(),
  });

  const [copilotPrompt, setCopilotPrompt] = useState("");
  const [copilotReply, setCopilotReply] = useState(
    "NH-44 Kurnool Toll shows +15m congestion affecting AP 16 Z 7782. Recommend holding Express AP 28 Z 4410 on bypass lane — saves 11 min."
  );
  const [copilotLoading, setCopilotLoading] = useState(false);

  const activeAlerts = sosAlerts.filter((a) => a.status === "Active");

  const stats = [
    {
      label: "Total Buses",
      value: String(overview?.totalBuses ?? 250),
      icon: <Bus className="h-5 w-5 text-primary" />,
      bg: "bg-primary-soft",
    },
    {
      label: "Active Buses",
      value: String(overview?.activeBuses ?? 238),
      icon: <Activity className="h-5 w-5 text-success" />,
      bg: "bg-success-soft",
    },
    {
      label: "Today's Bookings",
      value: (overview?.todaysBookings ?? 12480).toLocaleString("en-IN"),
      icon: <Ticket className="h-5 w-5 text-warning" />,
      bg: "bg-warning-soft",
    },
    {
      label: "Delayed Buses",
      value: String(overview?.delayedBuses ?? 18),
      icon: <AlertTriangle className="h-5 w-5 text-danger" />,
      bg: "bg-danger-soft",
    },
  ];

  const mapMarkers = [
    ...buses.map((b) => ({
      id: b.id,
      label: `${b.code} (${b.name})`,
      sublabel: `${b.from} → ${b.to} · ${b.speedKmh} km/h`,
      lat: b.lat,
      lng: b.lng,
      type: "bus" as const,
      status: b.status,
      etaMinutes: b.etaMinutes,
    })),
    ...activeAlerts.map((a) => ({
      id: a.id,
      label: `SOS: ${a.busCode}`,
      sublabel: a.reason,
      lat: a.lat,
      lng: a.lng,
      type: "sos" as const,
    })),
  ];

  const pieColors = [
    "var(--color-primary)",
    "var(--color-warning)",
    "var(--color-danger)",
  ];

  const handleAskCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotPrompt.trim() || copilotLoading) return;
    setCopilotLoading(true);
    try {
      const res = await api.askAssistant(copilotPrompt);
      setCopilotReply(res.reply);
      setCopilotPrompt("");
    } finally {
      setCopilotLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="Admin Dashboard — Fleet Monitoring & AI Insights"
    >
      <div className="space-y-5">
        {/* Live SOS Alert Banner */}
        {activeAlerts.length > 0 && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger/40 bg-danger-soft px-4 py-3 text-danger shadow-card"
          >
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-6 w-6 shrink-0 animate-pulse" />
              <div>
                <p className="text-sm font-extrabold">
                  LIVE SOS ALERT · {activeAlerts[0].busCode} ({activeAlerts[0].source})
                </p>
                <p className="text-xs font-medium">
                  {activeAlerts[0].reason} — {activeAlerts[0].locationLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateSosStatus(activeAlerts[0].id, "Acknowledged")}
                leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
              >
                Acknowledge
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => navigate("/admin/alerts")}
              >
                Open Alerts
              </Button>
            </div>
          </div>
        )}

        {/* 4 KPI Stat Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label} className="flex items-center gap-4">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] ${s.bg}`}
              >
                {s.icon}
              </span>
              <div>
                <p className="text-xs font-semibold text-muted">{s.label}</p>
                <p className="text-2xl font-extrabold text-ink">{s.value}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Middle Row: Live Fleet Map + Delay Analytics Bar Chart */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Card className="xl:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink">Live Fleet Tracking</h2>
              <button
                type="button"
                onClick={() => navigate("/admin/tracking")}
                className="text-xs font-bold text-primary hover:underline"
              >
                Expand Map →
              </button>
            </div>
            <MapView
              markers={mapMarkers}
              routePoints={ROUTE_CORRIDOR_POINTS}
              heightClass="h-[260px]"
            />
          </Card>

          <Card className="xl:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink">Delay Analytics</h2>
              <span className="text-xs font-semibold text-muted">Jan – Jun</span>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview?.delayAnalytics ?? []}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="onTime"
                    name="On Time"
                    fill="var(--color-primary)"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="delayed"
                    name="Delayed"
                    fill="var(--color-danger)"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Bottom Row: AI Operations Copilot + Passenger Feedback Donut */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Card className="xl:col-span-7 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink">
                <Bot className="h-4 w-4 text-primary" />
                AI Operations Copilot
              </h2>
              <button
                type="button"
                onClick={() => navigate("/admin/copilot")}
                className="text-xs font-bold text-primary hover:underline"
              >
                Full Copilot →
              </button>
            </div>

            <div className="rounded-[14px] border border-line bg-surface-subtle p-3.5 text-xs leading-relaxed text-ink">
              {copilotReply}
            </div>

            <form onSubmit={handleAskCopilot} className="flex items-center gap-2">
              <input
                type="text"
                value={copilotPrompt}
                onChange={(e) => setCopilotPrompt(e.target.value)}
                placeholder="Ask about bus delays, routes, or fleet anomalies..."
                className="min-h-[42px] flex-1 rounded-[12px] border border-line bg-surface px-3.5 text-xs font-medium text-ink placeholder:text-muted focus:border-primary focus:outline-none"
              />
              <Button
                type="submit"
                size="sm"
                loading={copilotLoading}
                leftIcon={<Send className="h-3.5 w-3.5" />}
              >
                Ask
              </Button>
            </form>
          </Card>

          <Card className="xl:col-span-5 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink">Passenger Feedback</h2>
              <span className="rounded-pill bg-success-soft px-2.5 py-0.5 text-xs font-bold text-success">
                92% Positive
              </span>
            </div>

            <div className="relative h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={overview?.feedbackSentiment ?? []}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={74}
                    paddingAngle={3}
                  >
                    {(overview?.feedbackSentiment ?? []).map((_, index) => (
                      <Cell key={index} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-ink">92%</span>
                <span className="text-[11px] font-semibold text-muted">Positive</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
