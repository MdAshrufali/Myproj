import { getStoreState } from "../../store/useAppStore";
import {
  DELAY_ANALYTICS_MONTHLY,
  FEEDBACK_SENTIMENT_DATA,
  SEED_DELAY_PREDICTIONS,
  SEED_STOPS,
} from "./fixtures";
import { Booking, BusService, BusStop, DelayPredictionRecord } from "../types";

const API_BASE_URL =
  typeof import.meta !== "undefined" &&
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL;

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  simulateError?: boolean;
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Mock API router mirroring REST endpoints (easily replaced by MSW or AWS API Gateway) */
async function mockRouter<T>(path: string, options: RequestOptions = {}): Promise<T> {
  await sleep(160);

  if (options.simulateError) {
    throw new Error("Simulated network error — please retry.");
  }

  const state = getStoreState();
  const method = options.method ?? "GET";

  if (path.startsWith("/api/buses?") || path === "/api/buses") {
    const queryStr = path.split("?")[1] ?? "";
    const params = new URLSearchParams(queryStr);
    const from = params.get("from")?.trim().toLowerCase();
    const to = params.get("to")?.trim().toLowerCase();
    const list = state.buses.map((b) => ({
      ...b,
      from: from ? params.get("from")! : b.from,
      to: to ? params.get("to")! : b.to,
    }));
    return list as unknown as T;
  }

  if (path.startsWith("/api/buses/")) {
    const id = path.replace("/api/buses/", "").split("?")[0];
    const bus = state.buses.find((b) => b.id === id) ?? state.buses[0];
    if (!bus) throw new Error("Bus not found");
    return bus as unknown as T;
  }

  if (path === "/api/stops") {
    return SEED_STOPS as unknown as T;
  }

  if (path === "/api/bookings" && method === "GET") {
    return state.bookings as unknown as T;
  }

  if (path === "/api/bookings" && method === "POST") {
    const { paymentMethod } = (options.body ?? {}) as {
      paymentMethod: Booking["paymentMethod"];
    };
    const booking = state.completeBooking(paymentMethod || "UPI");
    if (!booking) throw new Error("Unable to create booking");
    return booking as unknown as T;
  }

  if (path.startsWith("/api/bookings/") && path.endsWith("/cancel") && method === "PATCH") {
    const pnr = path.replace("/api/bookings/", "").replace("/cancel", "");
    state.cancelBooking(pnr);
    return { ok: true, pnr } as unknown as T;
  }

  if (path === "/api/assistant/chat" && method === "POST") {
    const { question } = (options.body ?? {}) as { question: string };
    const q = (question || "").toLowerCase();
    const latestBooking = state.bookings.find((b) => b.status === "Upcoming");
    const express = state.buses.find((b) => b.name === "APSRTC Express") ?? state.buses[0];
    const luxury = state.buses.find((b) => b.name === "Super Luxury") ?? state.buses[0];
    const delayed = state.buses.find((b) => b.status === "Delayed");

    let reply =
      "I checked the live Smart APSRTC network. Express and Super Luxury services on Hyderabad → Tirupati are running on schedule with 94% on-time confidence.";

    if (q.includes("where") || q.includes("track")) {
      const tracked =
        state.buses.find((b) => b.id === latestBooking?.busId) ?? state.buses[0];
      reply = `Bus ${tracked.code} (${tracked.name}) is moving at ${tracked.speedKmh} km/h. Next stop is ${tracked.nextStop} — arriving in ${tracked.etaMinutes} min (${tracked.eta}).`;
    } else if (q.includes("best") || q.includes("recommend") || q.includes("cheap")) {
      reply = `For value, ${express.name} (₹${express.fare}, ${express.seatsLeft} seats left) departs at ${express.departureTime}. For highest comfort & speed, ${luxury.name} (₹${luxury.fare}, AI Score ${luxury.aiScore}/100) takes ${luxury.duration}.`;
    } else if (q.includes("delay") || q.includes("late")) {
      reply = delayed
        ? `${delayed.name} (${delayed.code}) is currently delayed by +${delayed.delayMinutes} min due to Kurnool toll plaza traffic. All other Express & Super Luxury buses are On Time.`
        : "Great news! All tracked buses on your corridor are currently On Time.";
    } else if (q.includes("sos") || q.includes("help") || q.includes("emergency")) {
      reply =
        "For immediate emergencies, open the Emergency SOS screen to alert the APSRTC Control Room or tap 'Call 108'.";
    }

    return { reply, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) } as unknown as T;
  }

  if (path === "/api/admin/overview") {
    return {
      totalBuses: 247 + state.buses.length,
      activeBuses: 235 + state.buses.filter((b) => b.status !== "Delayed").length,
      todaysBookings: 12477 + state.bookings.length,
      delayedBuses: 17 + state.buses.filter((b) => b.status === "Delayed").length,
      delayAnalytics: DELAY_ANALYTICS_MONTHLY,
      feedbackSentiment: FEEDBACK_SENTIMENT_DATA,
      predictions: SEED_DELAY_PREDICTIONS,
    } as unknown as T;
  }

  throw new Error(`Unhandled API path: ${method} ${path}`);
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  if (API_BASE_URL) {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: { "Content-Type": "application/json" },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    if (!res.ok) {
      throw new Error(`API ${res.status}: ${res.statusText}`);
    }
    return (await res.json()) as T;
  }
  return mockRouter<T>(path, options);
}

export const api = {
  getBuses: (from?: string, to?: string, simulateError = false) =>
    apiRequest<BusService[]>(
      `/api/buses?from=${encodeURIComponent(from ?? "")}&to=${encodeURIComponent(to ?? "")}`,
      { simulateError }
    ),
  getBusById: (id: string, simulateError = false) =>
    apiRequest<BusService>(`/api/buses/${encodeURIComponent(id)}`, { simulateError }),
  getStops: (simulateError = false) =>
    apiRequest<BusStop[]>("/api/stops", { simulateError }),
  createBooking: (paymentMethod: Booking["paymentMethod"]) =>
    apiRequest<Booking>("/api/bookings", {
      method: "POST",
      body: { paymentMethod },
    }),
  cancelBooking: (pnr: string) =>
    apiRequest<{ ok: boolean; pnr: string }>(`/api/bookings/${encodeURIComponent(pnr)}/cancel`, {
      method: "PATCH",
    }),
  askAssistant: (question: string) =>
    apiRequest<{ reply: string; timestamp: string }>("/api/assistant/chat", {
      method: "POST",
      body: { question },
    }),
  getAdminOverview: () =>
    apiRequest<{
      totalBuses: number;
      activeBuses: number;
      todaysBookings: number;
      delayedBuses: number;
      delayAnalytics: typeof DELAY_ANALYTICS_MONTHLY;
      feedbackSentiment: typeof FEEDBACK_SENTIMENT_DATA;
      predictions: DelayPredictionRecord[];
    }>("/api/admin/overview"),
};
