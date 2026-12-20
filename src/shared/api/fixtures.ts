import {
  AdminUserRecord,
  AppNotification,
  Booking,
  BusService,
  BusStop,
  DelayPredictionRecord,
  DriverProfile,
  DriverTripHistoryItem,
  FeedbackRecord,
  RouteRecord,
  ScheduleRecord,
  SeatItem,
  SosAlert,
} from "../types";

export function buildSeatLayout(
  bookedNumbers: number[],
  ladiesNumbers: number[]
): SeatItem[] {
  const seats: SeatItem[] = [];
  for (let row = 1; row <= 8; row++) {
    const base = (row - 1) * 4;
    const nums = [base + 1, base + 2, base + 3, base + 4];
    nums.forEach((num, idx) => {
      const side: "left" | "right" = idx < 2 ? "left" : "right";
      const isWindow = idx === 0 || idx === 3;
      const status = bookedNumbers.includes(num)
        ? "booked"
        : ladiesNumbers.includes(num)
        ? "ladies"
        : "available";
      seats.push({
        number: num,
        row,
        side,
        isWindow,
        status,
      });
    });
  }
  return seats;
}

export interface CorridorWaypoint {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  kmFromStart: number;
  scheduledTime: string;
}

export const ROUTE_CORRIDOR_POINTS: CorridorWaypoint[] = [
  { id: "wp-1", name: "Hyderabad MGBS", area: "Imlibun Terminal", lat: 17.378, lng: 78.482, kmFromStart: 0, scheduledTime: "10:00 PM" },
  { id: "wp-2", name: "Jadcherla Bypass", area: "NH-44 Highway", lat: 16.7623, lng: 78.1417, kmFromStart: 88, scheduledTime: "11:15 PM" },
  { id: "wp-3", name: "Kurnool Toll Plaza", area: "NH-44 Junction", lat: 15.8281, lng: 78.0373, kmFromStart: 212, scheduledTime: "1:05 AM" },
  { id: "wp-4", name: "RTC Complex (Nandyal)", area: "Central Stand", lat: 15.4777, lng: 78.4873, kmFromStart: 285, scheduledTime: "2:10 AM" },
  { id: "wp-5", name: "Kadapa Ring Road", area: "NH-40 Bypass", lat: 14.4673, lng: 78.8242, kmFromStart: 410, scheduledTime: "3:45 AM" },
  { id: "wp-6", name: "Tirupati Central", area: "Main Bus Station", lat: 13.6288, lng: 79.4192, kmFromStart: 552, scheduledTime: "5:20 AM" },
];

export function interpolateCorridorPosition(
  progressPct: number,
  points: CorridorWaypoint[] = ROUTE_CORRIDOR_POINTS
): { lat: number; lng: number; bearingDeg: number; nextStop: string; kmCovered: number } {
  const clamped = Math.max(0, Math.min(100, progressPct));
  const totalDist = points[points.length - 1].kmFromStart;
  const targetKm = (clamped / 100) * totalDist;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (targetKm <= b.kmFromStart || i === points.length - 2) {
      const segLen = Math.max(1, b.kmFromStart - a.kmFromStart);
      const t = Math.max(0, Math.min(1, (targetKm - a.kmFromStart) / segLen));
      const lat = Number((a.lat + (b.lat - a.lat) * t).toFixed(4));
      const lng = Number((a.lng + (b.lng - a.lng) * t).toFixed(4));
      const dLng = b.lng - a.lng;
      const dLat = b.lat - a.lat;
      const bearingDeg = Math.round((Math.atan2(dLng, dLat) * 180) / Math.PI);
      return {
        lat,
        lng,
        bearingDeg,
        nextStop: b.name,
        kmCovered: Math.round(targetKm),
      };
    }
  }
  const last = points[points.length - 1];
  return { lat: last.lat, lng: last.lng, bearingDeg: 155, nextStop: last.name, kmCovered: totalDist };
}

export const SEED_BUSES: BusService[] = [
  {
    id: "bus-super-luxury",
    code: "AP 39 Z 1234",
    name: "Super Luxury",
    from: "Hyderabad",
    to: "Tirupati",
    departureTime: "10:00 PM",
    arrivalTime: "12:30 AM",
    duration: "2h 30m",
    fare: 450,
    seatsLeft: 20,
    totalSeats: 32,
    layout: "2+2",
    onTimePct: 96,
    status: "On Time",
    delayMinutes: 0,
    nextStop: "RTC Complex",
    eta: "10:25 PM",
    etaMinutes: 12,
    speedKmh: 58,
    progressPct: 62,
    lat: 14.95,
    lng: 79.35,
    amenities: ["Pushback Seats", "AC Cabin", "Live GPS", "USB Charging"],
    aiScore: 95,
    aiNote: "Highest punctuality & comfort on this corridor",
    seats: buildSeatLayout([2, 3, 7, 10, 14, 17, 22, 26, 28, 29, 31, 32], [5, 6]),
  },
  {
    id: "bus-express",
    code: "AP 28 Z 4410",
    name: "APSRTC Express",
    from: "Hyderabad",
    to: "Tirupati",
    departureTime: "9:30 PM",
    arrivalTime: "12:15 AM",
    duration: "2h 45m",
    fare: 320,
    seatsLeft: 19,
    totalSeats: 32,
    layout: "2+2",
    onTimePct: 93,
    status: "On Time",
    delayMinutes: 0,
    nextStop: "Gandhi Statue",
    eta: "10:12 PM",
    etaMinutes: 8,
    speedKmh: 52,
    progressPct: 71,
    lat: 14.44,
    lng: 79.65,
    amenities: ["Value Fare", "Live GPS", "Express Stops"],
    aiScore: 92,
    aiNote: "Best value fare with 93% on-time arrival",
    seats: buildSeatLayout([1, 4, 7, 8, 11, 12, 14, 15, 19, 22, 25, 29, 30], [5, 6]),
  },
  {
    id: "bus-deluxe",
    code: "AP 16 Z 7782",
    name: "Deluxe",
    from: "Hyderabad",
    to: "Tirupati",
    departureTime: "10:30 PM",
    arrivalTime: "1:20 AM",
    duration: "2h 50m",
    fare: 380,
    seatsLeft: 24,
    totalSeats: 32,
    layout: "2+2",
    onTimePct: 86,
    status: "Delayed",
    delayMinutes: 15,
    nextStop: "Railway Station",
    eta: "10:48 PM",
    etaMinutes: 19,
    speedKmh: 46,
    progressPct: 48,
    lat: 15.62,
    lng: 78.72,
    amenities: ["Extra Legroom", "Live GPS", "Reading Lights"],
    aiScore: 84,
    aiNote: "Moderate traffic near Kurnool bypass (+15 min)",
    seats: buildSeatLayout([2, 6, 10, 14, 18, 22, 26, 30], [5, 9]),
  },
];

export const SEED_STOPS: BusStop[] = [
  {
    id: "stop-1",
    name: "RTC Complex",
    distanceKm: 0.3,
    area: "Central Bus Stand",
    nextBusMin: 6,
    routesCount: 18,
    lat: 17.385,
    lng: 78.4867,
  },
  {
    id: "stop-2",
    name: "Gandhi Statue",
    distanceKm: 0.8,
    area: "MG Road Junction",
    nextBusMin: 11,
    routesCount: 12,
    lat: 17.392,
    lng: 78.494,
  },
  {
    id: "stop-3",
    name: "Railway Station",
    distanceKm: 1.2,
    area: "Platform 1 Gate",
    nextBusMin: 14,
    routesCount: 22,
    lat: 17.376,
    lng: 78.478,
  },
  {
    id: "stop-4",
    name: "MGBS Terminal",
    distanceKm: 1.9,
    area: "Imlibun Bay 4",
    nextBusMin: 4,
    routesCount: 34,
    lat: 17.378,
    lng: 78.482,
  },
  {
    id: "stop-5",
    name: "LB Nagar Junction",
    distanceKm: 2.7,
    area: "NH-65 Express Bay",
    nextBusMin: 9,
    routesCount: 15,
    lat: 17.345,
    lng: 78.55,
  },
];

export const SEED_BOOKINGS: Booking[] = [
  {
    pnr: "AP20250424123",
    busId: "bus-express",
    busName: "APSRTC Express",
    busCode: "AP 28 Z 4410",
    from: "Hyderabad",
    to: "Tirupati",
    boardingStop: "RTC Complex",
    date: "Tue, 24 Apr",
    departureTime: "9:30 PM",
    arrivalTime: "12:15 AM",
    seats: [11, 12],
    passengers: [
      {
        seatNumber: 11,
        name: "Ravi Kumar",
        age: "26",
        gender: "Male",
        mobile: "9876543210",
      },
      {
        seatNumber: 12,
        name: "Anitha Devi",
        age: "24",
        gender: "Female",
        mobile: "9876543211",
      },
    ],
    totalFare: 640,
    paymentMethod: "UPI",
    status: "Upcoming",
    createdAt: "2026-12-15T06:30:00.000Z",
  },
  {
    pnr: "AP20250410884",
    busId: "bus-super-luxury",
    busName: "Super Luxury",
    busCode: "AP 39 Z 1234",
    from: "Vijayawada",
    to: "Hyderabad",
    boardingStop: "RTC Complex",
    date: "Thu, 10 Apr",
    departureTime: "8:00 AM",
    arrivalTime: "1:15 PM",
    seats: [4],
    passengers: [
      {
        seatNumber: 4,
        name: "Suresh Babu",
        age: "31",
        gender: "Male",
        mobile: "9848012345",
      },
    ],
    totalFare: 450,
    paymentMethod: "Card",
    status: "Past",
    createdAt: "2026-12-01T08:00:00.000Z",
  },
  {
    pnr: "AP20250402519",
    busId: "bus-deluxe",
    busName: "Deluxe",
    busCode: "AP 16 Z 7782",
    from: "Tirupati",
    to: "Nellore",
    boardingStop: "Railway Station",
    date: "Wed, 02 Apr",
    departureTime: "4:15 PM",
    arrivalTime: "7:05 PM",
    seats: [18],
    passengers: [
      {
        seatNumber: 18,
        name: "Kiranmai V",
        age: "28",
        gender: "Female",
        mobile: "9000123456",
      },
    ],
    totalFare: 380,
    paymentMethod: "NetBanking",
    status: "Cancelled",
    createdAt: "2026-11-28T11:20:00.000Z",
  },
];

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    type: "delay",
    title: "Bus Delayed",
    message: "Your bus (AP 16 Z 7782) is delayed by 15 min near Kurnool bypass.",
    timeAgo: "2 min ago",
    read: false,
    createdAt: "2026-12-15T07:10:00.000Z",
  },
  {
    id: "notif-2",
    type: "booking",
    title: "Booking Confirmed",
    message: "Ticket confirmed for Hyderabad → Tirupati · PNR: AP20250424123",
    pnr: "AP20250424123",
    timeAgo: "5 min ago",
    read: false,
    createdAt: "2026-12-15T07:05:00.000Z",
  },
  {
    id: "notif-3",
    type: "offer",
    title: "New Offer",
    message: "Get 10% off on next Super Luxury or Express booking with Smart APSRTC!",
    timeAgo: "1 hr ago",
    read: true,
    createdAt: "2026-12-15T06:00:00.000Z",
  },
];

export const SEED_DRIVER: DriverProfile = {
  id: "DRV-1042",
  name: "K. Venkata Rao",
  badgeNumber: "APSRTC-B992",
  assignedBusId: "bus-super-luxury",
  assignedBusCode: "AP 39 Z 1234",
  route: "Hyderabad → Tirupati",
  nextStop: "RTC Complex",
  eta: "10:25 PM",
  shift: "Night Express (21:00 – 05:30)",
  status: "On Duty",
  rating: 4.9,
};

export const SEED_DRIVER_HISTORY: DriverTripHistoryItem[] = [
  {
    id: "trip-101",
    date: "24 Apr",
    route: "Hyderabad → Tirupati",
    busCode: "AP 39 Z 1234",
    duration: "5h 18m",
    distanceKm: 552,
    passengersCount: 28,
    status: "Completed",
  },
  {
    id: "trip-102",
    date: "23 Apr",
    route: "Tirupati → Hyderabad",
    busCode: "AP 39 Z 1234",
    duration: "5h 24m",
    distanceKm: 552,
    passengersCount: 31,
    status: "Completed",
  },
  {
    id: "trip-103",
    date: "21 Apr",
    route: "Vijayawada → Tirupati",
    busCode: "AP 39 Z 1234",
    duration: "6h 10m",
    distanceKm: 390,
    passengersCount: 25,
    status: "Completed",
  },
];

export const SEED_ALERTS: SosAlert[] = [
  {
    id: "alert-1",
    source: "Driver",
    sourceId: "DRV-2019",
    busCode: "AP 16 Z 7782",
    route: "Hyderabad → Tirupati",
    reason: "Highway bottleneck near Kurnool Toll Plaza (+15m delay)",
    severity: "Medium",
    locationLabel: "NH-44 Kurnool Toll",
    lat: 15.8281,
    lng: 78.0373,
    timestamp: "12 min ago",
    status: "Acknowledged",
  },
];

export const SEED_ROUTES: RouteRecord[] = [
  {
    id: "rt-1",
    code: "RT-HYD-TPT",
    origin: "Hyderabad",
    destination: "Tirupati",
    distanceKm: 552,
    avgDuration: "5h 20m",
    stopsCount: 9,
    activeBuses: 42,
    dailyRidership: 3840,
    onTimeRate: 94,
  },
  {
    id: "rt-2",
    code: "RT-VJA-HYD",
    origin: "Vijayawada",
    destination: "Hyderabad",
    distanceKm: 275,
    avgDuration: "4h 30m",
    stopsCount: 7,
    activeBuses: 58,
    dailyRidership: 4920,
    onTimeRate: 96,
  },
  {
    id: "rt-3",
    code: "RT-VSP-VJA",
    origin: "Visakhapatnam",
    destination: "Vijayawada",
    distanceKm: 348,
    avgDuration: "6h 10m",
    stopsCount: 11,
    activeBuses: 36,
    dailyRidership: 2790,
    onTimeRate: 89,
  },
  {
    id: "rt-4",
    code: "RT-TPT-NLR",
    origin: "Tirupati",
    destination: "Nellore",
    distanceKm: 132,
    avgDuration: "2h 35m",
    stopsCount: 6,
    activeBuses: 24,
    dailyRidership: 1850,
    onTimeRate: 97,
  },
  {
    id: "rt-5",
    code: "RT-GNT-HYD",
    origin: "Guntur",
    destination: "Hyderabad",
    distanceKm: 292,
    avgDuration: "5h 00m",
    stopsCount: 8,
    activeBuses: 29,
    dailyRidership: 2210,
    onTimeRate: 91,
  },
];

export const SEED_SCHEDULES: ScheduleRecord[] = [
  {
    id: "sch-1",
    route: "Hyderabad → Tirupati",
    busCode: "AP 39 Z 1234",
    category: "Super Luxury",
    driverName: "K. Venkata Rao",
    departure: "10:00 PM",
    arrival: "12:30 AM",
    frequency: "Daily",
    status: "Running",
  },
  {
    id: "sch-2",
    route: "Hyderabad → Tirupati",
    busCode: "AP 28 Z 4410",
    category: "APSRTC Express",
    driverName: "M. Srinivas",
    departure: "9:30 PM",
    arrival: "12:15 AM",
    frequency: "Daily",
    status: "Running",
  },
  {
    id: "sch-3",
    route: "Hyderabad → Tirupati",
    busCode: "AP 16 Z 7782",
    category: "Deluxe",
    driverName: "P. Narayana",
    departure: "10:30 PM",
    arrival: "1:20 AM",
    frequency: "Daily",
    status: "Delayed",
  },
  {
    id: "sch-4",
    route: "Vijayawada → Hyderabad",
    busCode: "AP 07 Z 3102",
    category: "Super Luxury",
    driverName: "B. Prasad",
    departure: "6:00 AM",
    arrival: "10:30 AM",
    frequency: "Daily",
    status: "Completed",
  },
  {
    id: "sch-5",
    route: "Visakhapatnam → Vijayawada",
    busCode: "AP 31 Z 8841",
    category: "APSRTC Express",
    driverName: "R. Satyanarayana",
    departure: "11:15 PM",
    arrival: "5:25 AM",
    frequency: "Mon–Sat",
    status: "Scheduled",
  },
];

export const SEED_DELAY_PREDICTIONS: DelayPredictionRecord[] = [
  {
    id: "pred-1",
    busCode: "AP 16 Z 7782",
    route: "Hyderabad → Tirupati",
    scheduledEta: "10:33 PM",
    predictedEta: "10:48 PM",
    predictedDelayMin: 15,
    confidencePct: 94,
    reason: "Toll plaza congestion + light rain on NH-44",
    risk: "High",
  },
  {
    id: "pred-2",
    busCode: "AP 39 Z 1234",
    route: "Hyderabad → Tirupati",
    scheduledEta: "10:25 PM",
    predictedEta: "10:25 PM",
    predictedDelayMin: 0,
    confidencePct: 97,
    reason: "Clear expressway flow, steady 58 km/h average",
    risk: "Low",
  },
  {
    id: "pred-3",
    busCode: "AP 28 Z 4410",
    route: "Hyderabad → Tirupati",
    scheduledEta: "10:12 PM",
    predictedEta: "10:14 PM",
    predictedDelayMin: 2,
    confidencePct: 91,
    reason: "Minor signal queue at RTC Complex approach",
    risk: "Low",
  },
  {
    id: "pred-4",
    busCode: "AP 31 Z 8841",
    route: "Visakhapatnam → Vijayawada",
    scheduledEta: "5:25 AM",
    predictedEta: "5:37 AM",
    predictedDelayMin: 12,
    confidencePct: 88,
    reason: "Roadworks diversion near Rajahmundry bridge",
    risk: "Medium",
  },
];

export const SEED_FEEDBACK: FeedbackRecord[] = [
  {
    id: "fb-1",
    passengerName: "Ravi Kumar",
    route: "Hyderabad → Tirupati",
    busCode: "AP 39 Z 1234",
    rating: 5,
    sentiment: "Positive",
    comment: "Clean cabin, accurate live ETA, and smooth seat booking without login!",
    date: "24 Apr 2026",
  },
  {
    id: "fb-2",
    passengerName: "Lakshmi Narayana",
    route: "Vijayawada → Hyderabad",
    busCode: "AP 28 Z 4410",
    rating: 5,
    sentiment: "Positive",
    comment: "Arrived 4 minutes early. Telugu interface made it very easy for my parents.",
    date: "24 Apr 2026",
  },
  {
    id: "fb-3",
    passengerName: "Syed Imtiaz",
    route: "Hyderabad → Tirupati",
    busCode: "AP 16 Z 7782",
    rating: 3,
    sentiment: "Neutral",
    comment: "AI assistant warned about 15m toll delay in advance, helpful but bus was late.",
    date: "23 Apr 2026",
  },
  {
    id: "fb-4",
    passengerName: "Padma Priya",
    route: "Tirupati → Nellore",
    busCode: "AP 07 Z 3102",
    rating: 5,
    sentiment: "Positive",
    comment: "Ladies seat reservation indicator is super clear and safe.",
    date: "22 Apr 2026",
  },
  {
    id: "fb-5",
    passengerName: "Harsha Vardhan",
    route: "Visakhapatnam → Vijayawada",
    busCode: "AP 31 Z 8841",
    rating: 2,
    sentiment: "Negative",
    comment: "AC cooling fluctuated during afternoon segment.",
    date: "21 Apr 2026",
  },
];

export const SEED_USERS: AdminUserRecord[] = [
  {
    id: "usr-1",
    name: "Dr. S. Madhavi",
    email: "madhavi.ops@apsrtc.gov.in",
    role: "Super Admin",
    depot: "Vijayawada HQ",
    status: "Active",
    lastActive: "Just now",
  },
  {
    id: "usr-2",
    name: "G. Ramesh Babu",
    email: "ramesh.dispatch@apsrtc.gov.in",
    role: "Fleet Dispatcher",
    depot: "Tirupati Central",
    status: "Active",
    lastActive: "4 min ago",
  },
  {
    id: "usr-3",
    name: "N. Deepika",
    email: "deepika.ai@apsrtc.gov.in",
    role: "Operations Analyst",
    depot: "Hyderabad MGBS",
    status: "Active",
    lastActive: "18 min ago",
  },
  {
    id: "usr-4",
    name: "V. Subba Rao",
    email: "subbarao.sos@apsrtc.gov.in",
    role: "Safety Officer",
    depot: "Kurnool Control",
    status: "Active",
    lastActive: "1 hr ago",
  },
];

export const DELAY_ANALYTICS_MONTHLY = [
  { month: "Jan", delayed: 42, onTime: 210 },
  { month: "Feb", delayed: 35, onTime: 220 },
  { month: "Mar", delayed: 28, onTime: 228 },
  { month: "Apr", delayed: 18, onTime: 238 },
  { month: "May", delayed: 24, onTime: 232 },
  { month: "Jun", delayed: 16, onTime: 240 },
];

export const FEEDBACK_SENTIMENT_DATA = [
  { name: "Positive", value: 92 },
  { name: "Neutral", value: 5 },
  { name: "Negative", value: 3 },
];
