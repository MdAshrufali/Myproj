import React, { useState } from "react";
import { Plus, Bus, CheckCircle2, AlertCircle, XCircle, Star } from "lucide-react";
import { AdminLayout } from "./AdminLayout";
import { DataTable } from "./DataTable";
import { Button, Chip, Input, Sheet } from "../../shared/ui";
import { useAppStore } from "../../store/useAppStore";
import { buildSeatLayout } from "../../shared/api/fixtures";
import { BusCategory } from "../../shared/types";
import clsx from "clsx";

export function AdminBusesPage() {
  const buses = useAppStore((s) => s.buses);
  const addBus = useAppStore((s) => s.addBus);
  const addToast = useAppStore((s) => s.addToast);

  const [openAdd, setOpenAdd] = useState(false);
  const [code, setCode] = useState("AP 09 Z 5590");
  const [category, setCategory] = useState<BusCategory>("Super Luxury");
  const [fare, setFare] = useState("420");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addBus({
      id: `bus-${Date.now()}`,
      code,
      name: category,
      from: "Hyderabad",
      to: "Tirupati",
      departureTime: "11:00 PM",
      arrivalTime: "4:15 AM",
      duration: "5h 15m",
      fare: Number(fare) || 400,
      seatsLeft: 28,
      totalSeats: 32,
      layout: "2+2",
      onTimePct: 95,
      status: "On Time",
      delayMinutes: 0,
      nextStop: "MGBS Terminal",
      eta: "11:10 PM",
      etaMinutes: 10,
      speedKmh: 55,
      progressPct: 12,
      lat: 17.38,
      lng: 78.49,
      amenities: ["Live GPS", "Pushback Seats"],
      aiScore: 94,
      aiNote: "Newly dispatched service",
      seats: buildSeatLayout([2, 10, 14, 22], [5, 6]),
    });
    setOpenAdd(false);
    addToast(`Added bus ${code} to active fleet`, "success");
  };

  return (
    <AdminLayout title="Bus Management" subtitle="Fleet Registry & Seat Capacity">
      <DataTable
        rows={buses}
        searchPlaceholder="Search bus code, category, route..."
        searchText={(b) => `${b.code} ${b.name} ${b.from} ${b.to}`}
        filterLabel="Status"
        filterOptions={["On Time", "Delayed"]}
        filterValue={(b) => b.status}
        headerActions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setOpenAdd(true)}
          >
            Add Bus
          </Button>
        }
        columns={[
          {
            key: "code",
            header: "Bus Number",
            sortValue: (b) => b.code,
            render: (b) => (
              <span className="inline-flex items-center gap-2 font-bold">
                <Bus className="h-4 w-4 text-primary" />
                {b.code}
              </span>
            ),
          },
          {
            key: "name",
            header: "Category",
            sortValue: (b) => b.name,
            render: (b) => b.name,
          },
          {
            key: "route",
            header: "Corridor",
            sortValue: (b) => b.from,
            render: (b) => `${b.from} → ${b.to}`,
          },
          {
            key: "fare",
            header: "Fare",
            sortValue: (b) => b.fare,
            render: (b) => <span className="font-bold text-primary">₹{b.fare}</span>,
          },
          {
            key: "seats",
            header: "Seats Left",
            sortValue: (b) => b.seatsLeft,
            render: (b) => `${b.seatsLeft} / ${b.totalSeats}`,
          },
          {
            key: "status",
            header: "Status",
            sortValue: (b) => b.status,
            render: (b) => (
              <Chip variant={b.status === "Delayed" ? "warning" : "success"}>
                {b.status}
              </Chip>
            ),
          },
        ]}
      />

      <Sheet open={openAdd} onClose={() => setOpenAdd(false)} title="Add Fleet Bus">
        <form onSubmit={handleAdd} className="space-y-3">
          <Input
            label="Registration Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BusCategory)}
              className="min-h-[46px] w-full rounded-[14px] border border-line bg-surface px-3 text-sm font-medium text-ink"
            >
              <option value="APSRTC Express">APSRTC Express</option>
              <option value="Super Luxury">Super Luxury</option>
              <option value="Deluxe">Deluxe</option>
            </select>
          </div>
          <Input
            label="Fare (₹)"
            type="number"
            value={fare}
            onChange={(e) => setFare(e.target.value)}
            required
          />
          <Button type="submit" fullWidth>
            Save Bus
          </Button>
        </form>
      </Sheet>
    </AdminLayout>
  );
}

export function AdminRoutesPage() {
  const routes = useAppStore((s) => s.routes);
  const addRoute = useAppStore((s) => s.addRoute);
  const addToast = useAppStore((s) => s.addToast);

  const [openAdd, setOpenAdd] = useState(false);
  const [origin, setOrigin] = useState("Kurnool");
  const [destination, setDestination] = useState("Tirupati");
  const [distance, setDistance] = useState("335");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addRoute({
      id: `rt-${Date.now()}`,
      code: `RT-${origin.slice(0, 3).toUpperCase()}-${destination.slice(0, 3).toUpperCase()}`,
      origin,
      destination,
      distanceKm: Number(distance) || 300,
      avgDuration: "5h 45m",
      stopsCount: 7,
      activeBuses: 14,
      dailyRidership: 1420,
      onTimeRate: 93,
    });
    setOpenAdd(false);
    addToast(`Route ${origin} → ${destination} added`, "success");
  };

  return (
    <AdminLayout title="Route Management" subtitle="Intercity Corridors & Ridership">
      <DataTable
        rows={routes}
        searchPlaceholder="Search route code, origin, destination..."
        searchText={(r) => `${r.code} ${r.origin} ${r.destination}`}
        headerActions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setOpenAdd(true)}
          >
            Add Route
          </Button>
        }
        columns={[
          {
            key: "code",
            header: "Route Code",
            sortValue: (r) => r.code,
            render: (r) => <span className="font-bold text-primary">{r.code}</span>,
          },
          {
            key: "corridor",
            header: "Corridor",
            sortValue: (r) => r.origin,
            render: (r) => `${r.origin} → ${r.destination}`,
          },
          {
            key: "distance",
            header: "Distance",
            sortValue: (r) => r.distanceKm,
            render: (r) => `${r.distanceKm} km · ${r.avgDuration}`,
          },
          {
            key: "buses",
            header: "Active Buses",
            sortValue: (r) => r.activeBuses,
            render: (r) => r.activeBuses,
          },
          {
            key: "ridership",
            header: "Daily Ridership",
            sortValue: (r) => r.dailyRidership,
            render: (r) => r.dailyRidership.toLocaleString("en-IN"),
          },
          {
            key: "ontime",
            header: "On-Time %",
            sortValue: (r) => r.onTimeRate,
            render: (r) => (
              <Chip variant={r.onTimeRate >= 92 ? "success" : "warning"}>
                {r.onTimeRate}%
              </Chip>
            ),
          },
        ]}
      />

      <Sheet open={openAdd} onClose={() => setOpenAdd(false)} title="Create New Route">
        <form onSubmit={handleAdd} className="space-y-3">
          <Input label="Origin City" value={origin} onChange={(e) => setOrigin(e.target.value)} required />
          <Input label="Destination City" value={destination} onChange={(e) => setDestination(e.target.value)} required />
          <Input label="Distance (km)" type="number" value={distance} onChange={(e) => setDistance(e.target.value)} required />
          <Button type="submit" fullWidth>Save Route</Button>
        </form>
      </Sheet>
    </AdminLayout>
  );
}

export function AdminSchedulePage() {
  const schedules = useAppStore((s) => s.schedules);

  return (
    <AdminLayout title="Schedule" subtitle="Daily Timetable & Crew Dispatch">
      <DataTable
        rows={schedules}
        searchPlaceholder="Search route, bus code, driver..."
        searchText={(s) => `${s.route} ${s.busCode} ${s.driverName} ${s.category}`}
        filterLabel="Status"
        filterOptions={["Running", "Scheduled", "Delayed", "Completed"]}
        filterValue={(s) => s.status}
        columns={[
          { key: "bus", header: "Bus", sortValue: (s) => s.busCode, render: (s) => <span className="font-bold">{s.busCode}</span> },
          { key: "route", header: "Route", sortValue: (s) => s.route, render: (s) => s.route },
          { key: "category", header: "Service", sortValue: (s) => s.category, render: (s) => s.category },
          { key: "driver", header: "Driver", sortValue: (s) => s.driverName, render: (s) => s.driverName },
          { key: "timing", header: "Departure → Arrival", render: (s) => `${s.departure} → ${s.arrival}` },
          {
            key: "status",
            header: "Status",
            sortValue: (s) => s.status,
            render: (s) => (
              <Chip
                variant={
                  s.status === "Running"
                    ? "success"
                    : s.status === "Delayed"
                    ? "danger"
                    : s.status === "Scheduled"
                    ? "soft"
                    : "neutral"
                }
              >
                {s.status}
              </Chip>
            ),
          },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminBookingsPage() {
  const bookings = useAppStore((s) => s.bookings);

  return (
    <AdminLayout
      title="Bookings"
      subtitle="Live Passenger Reservations (Synced with Passenger App)"
    >
      <DataTable
        rows={bookings}
        searchPlaceholder="Search PNR, route, passenger name..."
        searchText={(b) =>
          `${b.pnr} ${b.from} ${b.to} ${b.busName} ${b.passengers.map((p) => p.name).join(" ")}`
        }
        filterLabel="Status"
        filterOptions={["Upcoming", "Past", "Cancelled"]}
        filterValue={(b) => b.status}
        columns={[
          {
            key: "pnr",
            header: "PNR",
            sortValue: (b) => b.pnr,
            render: (b) => <span className="font-extrabold text-primary">{b.pnr}</span>,
          },
          {
            key: "passenger",
            header: "Primary Passenger",
            sortValue: (b) => b.passengers[0]?.name ?? "",
            render: (b) => b.passengers[0]?.name ?? "Guest",
          },
          {
            key: "route",
            header: "Route",
            sortValue: (b) => b.from,
            render: (b) => `${b.from} → ${b.to}`,
          },
          {
            key: "bus",
            header: "Service & Seats",
            render: (b) => `${b.busName} (${b.seats.join(", ")})`,
          },
          {
            key: "fare",
            header: "Fare",
            sortValue: (b) => b.totalFare,
            render: (b) => <span className="font-bold">₹{b.totalFare}</span>,
          },
          {
            key: "status",
            header: "Status",
            sortValue: (b) => b.status,
            render: (b) => (
              <span
                className={clsx(
                  "inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-[11px] font-bold",
                  b.status === "Upcoming" && "bg-success-soft text-success",
                  b.status === "Past" && "bg-surface-subtle text-muted",
                  b.status === "Cancelled" && "bg-danger-soft text-danger"
                )}
              >
                {b.status === "Upcoming" && <CheckCircle2 className="h-3 w-3" />}
                {b.status === "Past" && <AlertCircle className="h-3 w-3" />}
                {b.status === "Cancelled" && <XCircle className="h-3 w-3" />}
                {b.status}
              </span>
            ),
          },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminDriversPage() {
  const driverProfile = useAppStore((s) => s.driverProfile);
  const driverHistory = useAppStore((s) => s.driverHistory);

  const drivers = [
    {
      id: driverProfile.id,
      name: driverProfile.name,
      bus: driverProfile.assignedBusCode,
      route: driverProfile.route,
      trips: driverHistory.length,
      rating: driverProfile.rating,
      status: driverProfile.status,
    },
    {
      id: "DRV-1088",
      name: "M. Srinivas",
      bus: "AP 28 Z 4410",
      route: "Hyderabad → Tirupati",
      trips: 142,
      rating: 4.8,
      status: "In Transit",
    },
    {
      id: "DRV-2019",
      name: "P. Narayana",
      bus: "AP 16 Z 7782",
      route: "Hyderabad → Tirupati",
      trips: 98,
      rating: 4.6,
      status: "In Transit",
    },
    {
      id: "DRV-3054",
      name: "B. Prasad",
      bus: "AP 07 Z 3102",
      route: "Vijayawada → Hyderabad",
      trips: 215,
      rating: 4.9,
      status: "On Duty",
    },
    {
      id: "DRV-4112",
      name: "R. Satyanarayana",
      bus: "AP 31 Z 8841",
      route: "Visakhapatnam → Vijayawada",
      trips: 176,
      rating: 4.7,
      status: "Off Duty",
    },
  ];

  return (
    <AdminLayout title="Drivers" subtitle="Crew Roster, Assignments & Safety Ratings">
      <DataTable
        rows={drivers}
        searchPlaceholder="Search driver ID, name, bus..."
        searchText={(d) => `${d.id} ${d.name} ${d.bus} ${d.route}`}
        filterLabel="Status"
        filterOptions={["On Duty", "In Transit", "Off Duty"]}
        filterValue={(d) => d.status}
        columns={[
          { key: "id", header: "Driver ID", sortValue: (d) => d.id, render: (d) => <span className="font-bold text-primary">{d.id}</span> },
          { key: "name", header: "Name", sortValue: (d) => d.name, render: (d) => d.name },
          { key: "bus", header: "Assigned Bus", sortValue: (d) => d.bus, render: (d) => d.bus },
          { key: "route", header: "Route", render: (d) => d.route },
          {
            key: "rating",
            header: "Rating",
            sortValue: (d) => d.rating,
            render: (d) => (
              <span className="inline-flex items-center gap-1 font-bold">
                <Star className="h-3.5 w-3.5 fill-accent-yellow text-accent-yellow" />
                {d.rating}
              </span>
            ),
          },
          {
            key: "status",
            header: "Status",
            sortValue: (d) => d.status,
            render: (d) => (
              <Chip variant={d.status === "In Transit" ? "success" : d.status === "On Duty" ? "soft" : "neutral"}>
                {d.status}
              </Chip>
            ),
          },
        ]}
      />
    </AdminLayout>
  );
}

export function AdminUsersPage() {
  const users = useAppStore((s) => s.users);

  return (
    <AdminLayout title="Users and Roles" subtitle="Role-Based Access Control (RBAC)">
      <DataTable
        rows={users}
        searchPlaceholder="Search user name, email, depot..."
        searchText={(u) => `${u.name} ${u.email} ${u.role} ${u.depot}`}
        filterLabel="Role"
        filterOptions={[
          "Super Admin",
          "Fleet Dispatcher",
          "Operations Analyst",
          "Safety Officer",
        ]}
        filterValue={(u) => u.role}
        columns={[
          { key: "name", header: "Name", sortValue: (u) => u.name, render: (u) => <span className="font-bold">{u.name}</span> },
          { key: "email", header: "Email", sortValue: (u) => u.email, render: (u) => u.email },
          { key: "role", header: "Role", sortValue: (u) => u.role, render: (u) => <Chip variant="soft">{u.role}</Chip> },
          { key: "depot", header: "Depot", sortValue: (u) => u.depot, render: (u) => u.depot },
          {
            key: "status",
            header: "Status",
            sortValue: (u) => u.status,
            render: (u) => (
              <Chip variant={u.status === "Active" ? "success" : "neutral"}>
                {u.status}
              </Chip>
            ),
          },
          { key: "lastActive", header: "Last Active", render: (u) => u.lastActive },
        ]}
      />
    </AdminLayout>
  );
}
