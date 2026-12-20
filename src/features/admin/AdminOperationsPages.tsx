import React, { useState } from "react";
import {
  Bot,
  Send,
  Download,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  Star,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { AdminLayout } from "./AdminLayout";
import { DataTable } from "./DataTable";
import { Button, Card, Chip, MapView } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { api } from "../../shared/api/client";
import {
  DELAY_ANALYTICS_MONTHLY,
  ROUTE_CORRIDOR_POINTS,
  SEED_DELAY_PREDICTIONS,
} from "../../shared/api/fixtures";
import { ChatMessage } from "../../shared/types";
import clsx from "clsx";

export function AdminTrackingPage() {
  const buses = useAppStore((s) => s.buses);
  const sosAlerts = useAppStore((s) => s.sosAlerts);
  const [selectedId, setSelectedId] = useState(buses[0]?.id);

  const markers = [
    ...buses.map((b) => ({
      id: b.id,
      label: `${b.code} · ${b.name}`,
      sublabel: `Next: ${b.nextStop} · ${b.speedKmh} km/h`,
      lat: b.lat,
      lng: b.lng,
      type: "bus" as const,
      status: b.status,
      etaMinutes: b.etaMinutes,
    })),
    ...sosAlerts
      .filter((a) => a.status === "Active")
      .map((a) => ({
        id: a.id,
        label: `SOS: ${a.busCode}`,
        sublabel: a.reason,
        lat: a.lat,
        lng: a.lng,
        type: "sos" as const,
      })),
  ];

  return (
    <AdminLayout title="Live Tracking" subtitle="Real-Time Telemetry Across Active Corridors">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MapView
            markers={markers}
            routePoints={ROUTE_CORRIDOR_POINTS}
            selectedMarkerId={selectedId}
            onMarkerClick={(m) => setSelectedId(m.id)}
            heightClass="h-[460px]"
          />
        </div>
        <div className="space-y-3 lg:col-span-4">
          {buses.map((bus) => (
            <Card
              key={bus.id}
              interactive
              padding="sm"
              onClick={() => setSelectedId(bus.id)}
              className={clsx(
                "space-y-1.5",
                selectedId === bus.id && "border-primary ring-2 ring-primary/20"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-ink">{bus.code}</span>
                <Chip variant={bus.status === "Delayed" ? "warning" : "success"}>
                  {bus.status}
                </Chip>
              </div>
              <p className="text-xs font-medium text-muted">
                {bus.name} · {bus.from} → {bus.to}
              </p>
              <div className="flex justify-between text-xs pt-1">
                <span className="text-muted">Next: {bus.nextStop}</span>
                <span className="font-bold text-primary">
                  {bus.speedKmh} km/h · ETA {bus.etaMinutes}m
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

export function AdminAnalyticsPage() {
  const ridershipData = [
    { day: "Mon", passengers: 11200, revenue: 412000 },
    { day: "Tue", passengers: 11850, revenue: 438000 },
    { day: "Wed", passengers: 12100, revenue: 451000 },
    { day: "Thu", passengers: 12480, revenue: 469000 },
    { day: "Fri", passengers: 14320, revenue: 545000 },
    { day: "Sat", passengers: 15890, revenue: 612000 },
    { day: "Sun", passengers: 14950, revenue: 579000 },
  ];

  return (
    <AdminLayout title="Analytics" subtitle="Ridership, Punctuality & Revenue Intelligence">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-sm font-extrabold text-ink">Weekly Passenger Volume</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ridershipData}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="passengers"
                  stroke="var(--color-primary)"
                  fill="var(--color-primary-soft)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-sm font-extrabold text-ink">Monthly On-Time vs Delayed Trips</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DELAY_ANALYTICS_MONTHLY}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="onTime" name="On Time" fill="var(--color-success)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="delayed" name="Delayed" fill="var(--color-danger)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}

export function AdminCopilotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "cp-1",
      sender: "assistant",
      text: "Smart APSRTC AI Copilot online. Ask me to analyze corridor delays, reallocate spare buses, or summarize active SOS incidents.",
      timestamp: "09:41 AM",
    },
  ]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text, timestamp: "Now" },
    ]);
    setPrompt("");
    setLoading(true);
    try {
      const res = await api.askAssistant(text);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: "assistant", text: res.reply, timestamp: res.timestamp },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="AI Copilot" subtitle="Decision Support Framework for Fleet Dispatchers">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8 flex h-[520px] flex-col justify-between">
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={clsx(
                  "flex gap-2.5",
                  m.sender === "user" ? "justify-end" : "justify-start"
                )}
              >
                {m.sender === "assistant" && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <Bot className="h-4 w-4" />
                  </span>
                )}
                <div
                  className={clsx(
                    "max-w-[80%] rounded-[16px] px-4 py-2.5 text-xs leading-relaxed",
                    m.sender === "user"
                      ? "bg-primary text-white"
                      : "border border-line bg-surface-subtle text-ink"
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(prompt);
            }}
            className="mt-3 flex gap-2 border-t border-line pt-3"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask AI Copilot about delays, routes, or fleet capacity..."
              className="min-h-[44px] flex-1 rounded-[12px] border border-line bg-surface-subtle px-3.5 text-xs text-ink focus:border-primary focus:outline-none"
            />
            <Button type="submit" loading={loading} leftIcon={<Send className="h-4 w-4" />}>
              Send
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-4 space-y-3">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
            <Sparkles className="h-4 w-4 text-primary" />
            Recommended Prompts
          </h2>
          <div className="space-y-2">
            {[
              "Is my bus delayed on Hyderabad → Tirupati?",
              "Which bus is best for evening dispatch?",
              "Where is my bus AP 39 Z 1234 right now?",
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void send(q)}
                className="w-full rounded-[12px] border border-line bg-surface-subtle p-3 text-left text-xs font-semibold text-ink hover:border-primary hover:bg-primary-soft/50"
              >
                {q}
              </button>
            ))}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}

export function AdminReportsPage() {
  const bookings = useAppStore((s) => s.bookings);
  const addToast = useAppStore((s) => s.addToast);

  const exportCsv = () => {
    const header = "PNR,Route,Bus,Seats,Fare,Status\n";
    const body = bookings
      .map(
        (b) =>
          `${b.pnr},${b.from}-${b.to},${b.busName},"${b.seats.join(" ")}",${b.totalFare},${b.status}`
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "smart-apsrtc-bookings-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    addToast("Exported bookings report CSV", "success");
  };

  const reports = [
    {
      id: "rep-1",
      name: "Daily Bookings & Revenue Summary",
      period: "24 Apr 2026",
      records: bookings.length,
      format: "CSV",
    },
    {
      id: "rep-2",
      name: "Corridor On-Time & Delay SLA Report",
      period: "April 2026",
      records: 250,
      format: "CSV",
    },
    {
      id: "rep-3",
      name: "SOS & Safety Incident Audit",
      period: "Q2 2026",
      records: 14,
      format: "CSV",
    },
  ];

  return (
    <AdminLayout title="Reports" subtitle="Operational Exports & SLA Audits">
      <DataTable
        rows={reports}
        searchPlaceholder="Search reports..."
        searchText={(r) => `${r.name} ${r.period}`}
        columns={[
          { key: "name", header: "Report Title", sortValue: (r) => r.name, render: (r) => <span className="font-bold">{r.name}</span> },
          { key: "period", header: "Period", sortValue: (r) => r.period, render: (r) => r.period },
          { key: "records", header: "Records", sortValue: (r) => r.records, render: (r) => r.records },
          {
            key: "action",
            header: "Export",
            render: () => (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                onClick={exportCsv}
              >
                Download CSV
              </Button>
            ),
          },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminAlertsPage() {
  const sosAlerts = useAppStore((s) => s.sosAlerts);
  const updateSosStatus = useAppStore((s) => s.updateSosStatus);
  const addToast = useAppStore((s) => s.addToast);

  return (
    <AdminLayout
      title="Alerts and SOS"
      subtitle="Live Driver & Passenger Emergency Incidents"
    >
      <DataTable
        rows={sosAlerts}
        searchPlaceholder="Search bus code, source, location..."
        searchText={(a) => `${a.busCode} ${a.source} ${a.reason} ${a.locationLabel}`}
        filterLabel="Status"
        filterOptions={["Active", "Acknowledged", "Resolved"]}
        filterValue={(a) => a.status}
        columns={[
          {
            key: "source",
            header: "Source",
            sortValue: (a) => a.source,
            render: (a) => (
              <span className="inline-flex items-center gap-1.5 font-bold">
                <ShieldAlert className="h-4 w-4 text-danger" />
                {a.source} ({a.sourceId})
              </span>
            ),
          },
          { key: "bus", header: "Bus & Route", render: (a) => `${a.busCode} · ${a.route}` },
          { key: "reason", header: "Reason & Location", render: (a) => `${a.reason} (${a.locationLabel})` },
          {
            key: "status",
            header: "Status",
            sortValue: (a) => a.status,
            render: (a) => (
              <Chip
                variant={
                  a.status === "Active"
                    ? "danger"
                    : a.status === "Acknowledged"
                    ? "warning"
                    : "success"
                }
              >
                {a.status}
              </Chip>
            ),
          },
          {
            key: "actions",
            header: "Dispatch Action",
            render: (a) => (
              <div className="flex gap-1.5">
                {a.status === "Active" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      updateSosStatus(a.id, "Acknowledged");
                      addToast(`Alert for ${a.busCode} acknowledged`, "info");
                    }}
                  >
                    Acknowledge
                  </Button>
                )}
                {a.status !== "Resolved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                    onClick={() => {
                      updateSosStatus(a.id, "Resolved");
                      addToast(`Alert for ${a.busCode} resolved`, "success");
                    }}
                  >
                    Resolve
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminPredictionsPage() {
  return (
    <AdminLayout
      title="Delay Predictions"
      subtitle="AI ETA & Bottleneck Risk Forecasting"
    >
      <DataTable
        rows={SEED_DELAY_PREDICTIONS}
        searchPlaceholder="Search bus, route, reason..."
        searchText={(p) => `${p.busCode} ${p.route} ${p.reason}`}
        filterLabel="Risk"
        filterOptions={["Low", "Medium", "High"]}
        filterValue={(p) => p.risk}
        columns={[
          { key: "bus", header: "Bus", sortValue: (p) => p.busCode, render: (p) => <span className="font-bold">{p.busCode}</span> },
          { key: "route", header: "Corridor", sortValue: (p) => p.route, render: (p) => p.route },
          { key: "eta", header: "Sched → AI ETA", render: (p) => `${p.scheduledEta} → ${p.predictedEta}` },
          {
            key: "delay",
            header: "Pred. Delay",
            sortValue: (p) => p.predictedDelayMin,
            render: (p) => (
              <span className={p.predictedDelayMin > 0 ? "font-bold text-danger" : "font-bold text-success"}>
                {p.predictedDelayMin === 0 ? "On Time" : `+${p.predictedDelayMin} min`}
              </span>
            ),
          },
          { key: "confidence", header: "AI Confidence", sortValue: (p) => p.confidencePct, render: (p) => `${p.confidencePct}%` },
          {
            key: "risk",
            header: "Risk",
            sortValue: (p) => p.risk,
            render: (p) => (
              <Chip variant={p.risk === "High" ? "danger" : p.risk === "Medium" ? "warning" : "success"}>
                {p.risk}
              </Chip>
            ),
          },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminFeedbackPage() {
  const feedback = useAppStore((s) => s.feedback);

  return (
    <AdminLayout title="Passenger Feedback" subtitle="Sentiment & Ride Quality Scores">
      <DataTable
        rows={feedback}
        searchPlaceholder="Search passenger, bus, comment..."
        searchText={(f) => `${f.passengerName} ${f.route} ${f.busCode} ${f.comment}`}
        filterLabel="Sentiment"
        filterOptions={["Positive", "Neutral", "Negative"]}
        filterValue={(f) => f.sentiment}
        columns={[
          { key: "name", header: "Passenger", sortValue: (f) => f.passengerName, render: (f) => <span className="font-bold">{f.passengerName}</span> },
          { key: "route", header: "Route & Bus", render: (f) => `${f.route} (${f.busCode})` },
          {
            key: "rating",
            header: "Rating",
            sortValue: (f) => f.rating,
            render: (f) => (
              <span className="inline-flex items-center gap-1 font-bold">
                <Star className="h-3.5 w-3.5 fill-accent-yellow text-accent-yellow" />
                {f.rating}/5
              </span>
            ),
          },
          {
            key: "sentiment",
            header: "Sentiment",
            sortValue: (f) => f.sentiment,
            render: (f) => (
              <Chip variant={f.sentiment === "Positive" ? "success" : f.sentiment === "Neutral" ? "warning" : "danger"}>
                {f.sentiment}
              </Chip>
            ),
          },
          { key: "comment", header: "Comment", render: (f) => <span className="max-w-xs truncate block">{f.comment}</span> },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminSettingsPage() {
  const darkMode = useAppStore((s) => s.darkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  const addToast = useAppStore((s) => s.addToast);
  const [holdMinutes, setHoldMinutes] = useState("5");
  const [delayThreshold, setDelayThreshold] = useState("10");

  return (
    <AdminLayout title="Settings" subtitle="Platform Thresholds & Telemetry Policies">
      <div className="max-w-2xl space-y-4">
        <Card className="space-y-4">
          <h2 className="text-sm font-extrabold text-ink">Operational Parameters</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1">
                Seat Hold Timeout (Minutes)
              </label>
              <input
                type="number"
                value={holdMinutes}
                onChange={(e) => setHoldMinutes(e.target.value)}
                className="min-h-[44px] w-full rounded-[12px] border border-line bg-surface-subtle px-3 text-sm font-semibold text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1">
                Delay Alert Threshold (Minutes)
              </label>
              <input
                type="number"
                value={delayThreshold}
                onChange={(e) => setDelayThreshold(e.target.value)}
                className="min-h-[44px] w-full rounded-[12px] border border-line bg-surface-subtle px-3 text-sm font-semibold text-ink"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-3">
            <div>
              <p className="text-sm font-bold text-ink">Command Dark Theme</p>
              <p className="text-xs text-muted">Apply dark mode tokens across all portals</p>
            </div>
            <Button size="sm" variant="outline" onClick={toggleDarkMode}>
              {darkMode ? "Switch to Light" : "Switch to Dark"}
            </Button>
          </div>

          <Button onClick={() => addToast("Platform settings saved", "success")}>
            Save Configuration
          </Button>
        </Card>
      </div>
    </AdminLayout>
  );
}
