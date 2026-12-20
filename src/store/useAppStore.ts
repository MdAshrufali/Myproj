import { useSyncExternalStore } from "react";
import {
  AdminUserRecord,
  AppNotification,
  Booking,
  BusService,
  DriverProfile,
  DriverTripHistoryItem,
  FeedbackRecord,
  PassengerDetail,
  RouteRecord,
  ScheduleRecord,
  SosAlert,
} from "../shared/types";
import {
  SEED_ALERTS,
  SEED_BOOKINGS,
  SEED_BUSES,
  SEED_DRIVER,
  SEED_DRIVER_HISTORY,
  SEED_FEEDBACK,
  SEED_NOTIFICATIONS,
  SEED_ROUTES,
  SEED_SCHEDULES,
  SEED_USERS,
} from "../shared/api/fixtures";
import { ToastItem } from "../shared/ui/Toast";

export interface SearchState {
  from: string;
  to: string;
  date: string;
  boardingStop: string;
}

export interface AppState {
  // Preferences & UI
  darkMode: boolean;
  alertsEnabled: boolean;
  windowSeatPref: boolean;
  ladiesAlertPref: boolean;
  audioCuesPref: boolean;
  toasts: ToastItem[];

  // Passenger search & booking flow (persisted in sessionStorage)
  search: SearchState;
  selectedBusId: string | null;
  selectedSeats: number[];
  seatHoldExpiresAt: number | null;
  passengerDetails: PassengerDetail[];
  lastConfirmedPnr: string | null;

  // Shared live domain entities
  buses: BusService[];
  bookings: Booking[];
  notifications: AppNotification[];

  // Driver app state
  driverLoggedIn: boolean;
  driverProfile: DriverProfile;
  driverTripStage: "idle" | "ready" | "active";
  driverTripStartedAt: number | null;
  driverHistory: DriverTripHistoryItem[];

  // Admin app state
  adminLoggedIn: boolean;
  sosAlerts: SosAlert[];
  routes: RouteRecord[];
  schedules: ScheduleRecord[];
  feedback: FeedbackRecord[];
  users: AdminUserRecord[];

  // Actions
  toggleDarkMode: () => void;
  setPreference: (
    key: "alertsEnabled" | "windowSeatPref" | "ladiesAlertPref" | "audioCuesPref",
    value: boolean
  ) => void;
  addToast: (message: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: string) => void;

  setSearch: (patch: Partial<SearchState>) => void;
  swapCities: () => void;
  selectBus: (busId: string) => void;
  toggleSeat: (seatNumber: number) => { ok: boolean; reason?: "max" | "booked" };
  clearSeatSelection: () => void;
  expireSeatHold: () => void;
  setPassengerDetails: (details: PassengerDetail[]) => void;
  completeBooking: (paymentMethod: Booking["paymentMethod"]) => Booking | null;
  cancelBooking: (pnr: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Driver actions
  loginDriver: (driverId: string) => void;
  logoutDriver: () => void;
  setDriverTripStage: (stage: "idle" | "ready" | "active") => void;
  endDriverTrip: (elapsedSeconds: number) => void;

  // SOS & Admin actions
  triggerSos: (payload: {
    source: "Driver" | "Passenger";
    sourceId: string;
    busCode: string;
    route: string;
    reason: string;
    locationLabel: string;
  }) => SosAlert;
  updateSosStatus: (id: string, status: SosAlert["status"]) => void;
  loginAdmin: () => void;
  logoutAdmin: () => void;
  addBus: (bus: BusService) => void;
  addRoute: (route: RouteRecord) => void;
  updateBusOccupancy: (busId: string, delta: number) => boolean;

  // Real-time telemetry tick
  tickSimulation: () => void;
}

const STORAGE_KEY = "smart_apsrtc_store_v1";

const DEFAULT_PERSISTED = {
  darkMode: false,
  alertsEnabled: true,
  windowSeatPref: true,
  ladiesAlertPref: true,
  audioCuesPref: false,
  search: {
    from: "Hyderabad",
    to: "Tirupati",
    date: "2026-04-24",
    boardingStop: "RTC Complex",
  },
  selectedBusId: "bus-super-luxury",
  selectedSeats: [11, 12] as number[],
  seatHoldExpiresAt: null as number | null,
  passengerDetails: [] as PassengerDetail[],
  lastConfirmedPnr: "AP20250424123" as string | null,
  buses: SEED_BUSES,
  bookings: SEED_BOOKINGS,
  notifications: SEED_NOTIFICATIONS,
  driverLoggedIn: false,
  driverProfile: SEED_DRIVER,
  driverTripStage: "idle" as const,
  driverTripStartedAt: null as number | null,
  driverHistory: SEED_DRIVER_HISTORY,
  adminLoggedIn: false,
  sosAlerts: SEED_ALERTS,
  routes: SEED_ROUTES,
  schedules: SEED_SCHEDULES,
  feedback: SEED_FEEDBACK,
  users: SEED_USERS,
};

type PersistedKeys = keyof typeof DEFAULT_PERSISTED;

function loadPersisted(): typeof DEFAULT_PERSISTED {
  try {
    const raw =
      typeof window !== "undefined" ? window.sessionStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<typeof DEFAULT_PERSISTED>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      search: { ...DEFAULT_PERSISTED.search, ...(parsed.search ?? {}) },
      driverProfile: {
        ...DEFAULT_PERSISTED.driverProfile,
        ...(parsed.driverProfile ?? {}),
      },
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function savePersisted(state: AppState) {
  try {
    if (typeof window === "undefined") return;
    const keys = Object.keys(DEFAULT_PERSISTED) as PersistedKeys[];
    const snapshot: Record<string, unknown> = {};
    for (const k of keys) {
      snapshot[k] = state[k];
    }
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

function syncDocumentDarkClass(dark: boolean) {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", dark);
  }
}

const listeners = new Set<() => void>();

const syncChannel =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel("smart_apsrtc_sync")
    : null;

function notify() {
  listeners.forEach((l) => l());
}

function updateState(
  updater: (prev: AppState) => Partial<AppState>,
  broadcast = true
) {
  const patch = updater(storeState);
  storeState = { ...storeState, ...patch };
  savePersisted(storeState);
  syncDocumentDarkClass(storeState.darkMode);
  if (broadcast && syncChannel) {
    try {
      syncChannel.postMessage({
        type: "SYNC",
        buses: storeState.buses,
        bookings: storeState.bookings,
        notifications: storeState.notifications,
        sosAlerts: storeState.sosAlerts,
      });
    } catch {
      // Ignore channel failures
    }
  }
  notify();
}

if (syncChannel) {
  syncChannel.onmessage = (event) => {
    const data = event.data as {
      type?: string;
      buses?: BusService[];
      bookings?: Booking[];
      notifications?: AppNotification[];
      sosAlerts?: SosAlert[];
    };
    if (data?.type === "SYNC") {
      updateState(
        () => ({
          ...(data.buses ? { buses: data.buses } : {}),
          ...(data.bookings ? { bookings: data.bookings } : {}),
          ...(data.notifications ? { notifications: data.notifications } : {}),
          ...(data.sosAlerts ? { sosAlerts: data.sosAlerts } : {}),
        }),
        false
      );
    }
  };
}

const initial = loadPersisted();
syncDocumentDarkClass(initial.darkMode);

let storeState: AppState = {
  ...initial,
  toasts: [],

  toggleDarkMode: () => {
    updateState((s) => ({ darkMode: !s.darkMode }));
  },

  setPreference: (key, value) => {
    updateState(() => ({ [key]: value } as Partial<AppState>));
  },

  addToast: (message, type = "info") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    storeState = {
      ...storeState,
      toasts: [...storeState.toasts.slice(-2), { id, message, type }],
    };
    notify();
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        storeState.dismissToast(id);
      }, 3600);
    }
  },

  dismissToast: (id) => {
    storeState = {
      ...storeState,
      toasts: storeState.toasts.filter((t) => t.id !== id),
    };
    notify();
  },

  setSearch: (patch) => {
    updateState((s) => ({ search: { ...s.search, ...patch } }));
  },

  swapCities: () => {
    updateState((s) => ({
      search: {
        ...s.search,
        from: s.search.to,
        to: s.search.from,
      },
    }));
  },

  selectBus: (busId) => {
    updateState((s) => {
      const busChanged = s.selectedBusId !== busId;
      return {
        selectedBusId: busId,
        selectedSeats: busChanged ? [] : s.selectedSeats,
        seatHoldExpiresAt: busChanged ? null : s.seatHoldExpiresAt,
        passengerDetails: busChanged ? [] : s.passengerDetails,
      };
    });
  },

  toggleSeat: (seatNumber) => {
    const bus = storeState.buses.find((b) => b.id === storeState.selectedBusId);
    const seatObj = bus?.seats.find((st) => st.number === seatNumber);
    if (seatObj?.status === "booked") {
      return { ok: false, reason: "booked" };
    }

    const exists = storeState.selectedSeats.includes(seatNumber);
    if (!exists && storeState.selectedSeats.length >= 4) {
      return { ok: false, reason: "max" };
    }

    const nextSeats = exists
      ? storeState.selectedSeats.filter((n) => n !== seatNumber)
      : [...storeState.selectedSeats, seatNumber].sort((a, b) => a - b);

    const nextHold =
      nextSeats.length > 0
        ? storeState.seatHoldExpiresAt ?? Date.now() + 5 * 60 * 1000
        : null;

    updateState(() => ({
      selectedSeats: nextSeats,
      seatHoldExpiresAt: nextHold,
    }));
    return { ok: true };
  },

  clearSeatSelection: () => {
    updateState(() => ({
      selectedSeats: [],
      seatHoldExpiresAt: null,
      passengerDetails: [],
    }));
  },

  expireSeatHold: () => {
    updateState(() => ({
      selectedSeats: [],
      seatHoldExpiresAt: null,
    }));
  },

  setPassengerDetails: (details) => {
    updateState(() => ({ passengerDetails: details }));
  },

  completeBooking: (paymentMethod) => {
    const s = storeState;
    const bus = s.buses.find((b) => b.id === s.selectedBusId);
    if (!bus || s.selectedSeats.length === 0) return null;

    const pnr = `AP${new Date().getFullYear()}${Math.floor(100000 + Math.random() * 899999)}`;
    const totalFare = bus.fare * s.selectedSeats.length;

    const formattedDate = (() => {
      try {
        const d = new Date(s.search.date);
        if (Number.isNaN(d.getTime())) return "Tue, 24 Apr";
        return d.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "2-digit",
          month: "short",
        });
      } catch {
        return "Tue, 24 Apr";
      }
    })();

    const booking: Booking = {
      pnr,
      busId: bus.id,
      busName: bus.name,
      busCode: bus.code,
      from: s.search.from || bus.from,
      to: s.search.to || bus.to,
      boardingStop: s.search.boardingStop || "RTC Complex",
      date: formattedDate,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      seats: [...s.selectedSeats],
      passengers:
        s.passengerDetails.length === s.selectedSeats.length
          ? s.passengerDetails
          : s.selectedSeats.map((num, i) => ({
              seatNumber: num,
              name: `Passenger ${i + 1}`,
              age: "28",
              gender: "Male",
              mobile: "9876543210",
            })),
      totalFare,
      paymentMethod,
      status: "Upcoming",
      createdAt: new Date().toISOString(),
    };

    const updatedBuses = s.buses.map((b) => {
      if (b.id !== bus.id) return b;
      const updatedSeats = b.seats.map((seat) =>
        s.selectedSeats.includes(seat.number)
          ? { ...seat, status: "booked" as const }
          : seat
      );
      const seatsLeft = updatedSeats.filter((st) => st.status !== "booked").length;
      return { ...b, seats: updatedSeats, seatsLeft };
    });

    const newNotification: AppNotification = {
      id: `notif-${Date.now()}`,
      type: "booking",
      title: "Booking Confirmed",
      message: `Ticket confirmed for ${booking.from} → ${booking.to} · PNR: ${pnr}`,
      pnr,
      timeAgo: "Just now",
      read: false,
      createdAt: new Date().toISOString(),
    };

    updateState(() => ({
      buses: updatedBuses,
      bookings: [booking, ...s.bookings],
      notifications: [newNotification, ...s.notifications],
      lastConfirmedPnr: pnr,
      selectedSeats: [],
      seatHoldExpiresAt: null,
      passengerDetails: [],
    }));

    return booking;
  },

  cancelBooking: (pnr) => {
    updateState((s) => {
      const target = s.bookings.find((b) => b.pnr === pnr);
      const nextBookings = s.bookings.map((b) =>
        b.pnr === pnr ? { ...b, status: "Cancelled" as const } : b
      );
      const nextBuses = target
        ? s.buses.map((bus) => {
            if (bus.id !== target.busId) return bus;
            const nextSeats = bus.seats.map((seat) =>
              target.seats.includes(seat.number)
                ? { ...seat, status: "available" as const }
                : seat
            );
            return {
              ...bus,
              seats: nextSeats,
              seatsLeft: nextSeats.filter((st) => st.status !== "booked").length,
            };
          })
        : s.buses;

      const cancelNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        type: "booking",
        title: "Ticket Cancelled",
        message: `Booking ${pnr} was cancelled and seats were released.`,
        pnr,
        timeAgo: "Just now",
        read: false,
        createdAt: new Date().toISOString(),
      };

      return {
        bookings: nextBookings,
        buses: nextBuses,
        notifications: [cancelNotif, ...s.notifications],
      };
    });
  },

  markNotificationRead: (id) => {
    updateState((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  markAllNotificationsRead: () => {
    updateState((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  loginDriver: (driverId) => {
    updateState((s) => ({
      driverLoggedIn: true,
      driverProfile: {
        ...s.driverProfile,
        id: driverId || "DRV-1042",
        status: "On Duty",
      },
    }));
  },

  logoutDriver: () => {
    updateState(() => ({
      driverLoggedIn: false,
      driverTripStage: "idle",
      driverTripStartedAt: null,
    }));
  },

  setDriverTripStage: (stage) => {
    updateState((s) => ({
      driverTripStage: stage,
      driverTripStartedAt: stage === "active" ? Date.now() : null,
      driverProfile: {
        ...s.driverProfile,
        status: stage === "active" ? "In Transit" : "On Duty",
      },
    }));
  },

  endDriverTrip: (elapsedSeconds) => {
    const mins = Math.max(1, Math.floor(elapsedSeconds / 60));
    const secs = elapsedSeconds % 60;
    const duration =
      mins >= 60
        ? `${Math.floor(mins / 60)}h ${mins % 60}m`
        : `${mins}m ${String(secs).padStart(2, "0")}s`;

    updateState((s) => {
      const completed: DriverTripHistoryItem = {
        id: `trip-${Date.now()}`,
        date: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        route: s.driverProfile.route,
        busCode: s.driverProfile.assignedBusCode,
        duration,
        distanceKm: 552,
        passengersCount: 24,
        status: "Completed",
      };

      return {
        driverTripStage: "idle",
        driverTripStartedAt: null,
        driverProfile: {
          ...s.driverProfile,
          status: "On Duty",
        },
        driverHistory: [completed, ...s.driverHistory],
      };
    });
  },

  triggerSos: (payload) => {
    const alert: SosAlert = {
      id: `sos-${Date.now()}`,
      source: payload.source,
      sourceId: payload.sourceId,
      busCode: payload.busCode,
      route: payload.route,
      reason: payload.reason,
      severity: "Critical",
      locationLabel: payload.locationLabel,
      lat: 15.22 + (Math.random() - 0.5) * 0.4,
      lng: 79.1 + (Math.random() - 0.5) * 0.4,
      timestamp: "Just now",
      status: "Active",
    };

    const sosNotif: AppNotification = {
      id: `notif-sos-${Date.now()}`,
      type: "sos",
      title: `SOS Alert (${payload.source})`,
      message: `${payload.busCode}: ${payload.reason} at ${payload.locationLabel}`,
      timeAgo: "Just now",
      read: false,
      createdAt: new Date().toISOString(),
    };

    updateState((s) => ({
      sosAlerts: [alert, ...s.sosAlerts],
      notifications: [sosNotif, ...s.notifications],
    }));

    return alert;
  },

  updateSosStatus: (id, status) => {
    updateState((s) => ({
      sosAlerts: s.sosAlerts.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
  },

  loginAdmin: () => {
    updateState(() => ({ adminLoggedIn: true }));
  },

  logoutAdmin: () => {
    updateState(() => ({ adminLoggedIn: false }));
  },

  addBus: (bus) => {
    updateState((s) => ({ buses: [bus, ...s.buses] }));
  },

  addRoute: (route) => {
    updateState((s) => ({ routes: [route, ...s.routes] }));
  },

  updateBusOccupancy: (busId, delta) => {
    const bus = storeState.buses.find((b) => b.id === busId);
    if (!bus || delta === 0) return false;

    const bookedCount = bus.seats.filter((st) => st.status === "booked").length;
    if (delta > 0 && bookedCount + delta > bus.totalSeats) return false;
    if (delta < 0 && bookedCount + delta < 0) return false;

    let remaining = Math.abs(delta);
    const updatedSeats =
      delta > 0
        ? bus.seats.map((seat) => {
            if (remaining > 0 && seat.status !== "booked") {
              remaining -= 1;
              return { ...seat, status: "booked" as const };
            }
            return seat;
          })
        : [...bus.seats]
            .reverse()
            .map((seat) => {
              if (remaining > 0 && seat.status === "booked") {
                remaining -= 1;
                return { ...seat, status: "available" as const };
              }
              return seat;
            })
            .reverse();

    const seatsLeft = updatedSeats.filter((st) => st.status !== "booked").length;
    updateState((s) => ({
      buses: s.buses.map((b) =>
        b.id === busId ? { ...b, seats: updatedSeats, seatsLeft } : b
      ),
    }));
    return true;
  },

  tickSimulation: () => {
    updateState((s) => {
      const buses = s.buses.map((b, idx) => {
        const deltaLat = (idx % 2 === 0 ? -1 : 1) * 0.015;
        const deltaLng = (idx % 2 === 0 ? 1 : -1) * 0.012;
        const nextProgress = b.progressPct >= 95 ? 25 : b.progressPct + 2;
        const nextEtaMin = Math.max(2, b.etaMinutes <= 2 ? 14 : b.etaMinutes - 1);
        const speedJitter = Math.max(38, Math.min(68, b.speedKmh + (idx % 2 === 0 ? 1 : -1)));
        return {
          ...b,
          lat: Number((b.lat + deltaLat * 0.35).toFixed(4)),
          lng: Number((b.lng + deltaLng * 0.35).toFixed(4)),
          progressPct: nextProgress,
          etaMinutes: nextEtaMin,
          speedKmh: speedJitter,
        };
      });
      return { buses };
    });
  },
};

export function getStoreState(): AppState {
  return storeState;
}

export function useAppStore<T>(selector: (state: AppState) => T): T {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => selector(storeState),
    () => selector(storeState)
  );
}
