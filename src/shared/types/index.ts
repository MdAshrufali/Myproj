export type BusCategory = "APSRTC Express" | "Super Luxury" | "Deluxe";

export type SeatStatus = "available" | "booked" | "ladies";

export interface SeatItem {
  number: number;
  row: number;
  side: "left" | "right";
  isWindow: boolean;
  status: SeatStatus;
}

export interface BusService {
  id: string;
  code: string;
  name: BusCategory;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  fare: number;
  seatsLeft: number;
  totalSeats: number;
  layout: "2+2";
  onTimePct: number;
  status: "On Time" | "Delayed" | "Active";
  delayMinutes: number;
  nextStop: string;
  eta: string;
  etaMinutes: number;
  speedKmh: number;
  progressPct: number;
  lat: number;
  lng: number;
  amenities: string[];
  aiScore: number;
  aiNote: string;
  seats: SeatItem[];
}

export interface BusStop {
  id: string;
  name: string;
  distanceKm: number;
  area: string;
  nextBusMin: number;
  routesCount: number;
  lat: number;
  lng: number;
}

export interface PassengerDetail {
  seatNumber: number;
  name: string;
  age: string;
  gender: "Male" | "Female" | "Other";
  mobile: string;
}

export type BookingStatus = "Upcoming" | "Past" | "Cancelled";

export interface Booking {
  pnr: string;
  busId: string;
  busName: BusCategory;
  busCode: string;
  from: string;
  to: string;
  boardingStop: string;
  date: string;
  departureTime: string;
  arrivalTime: string;
  seats: number[];
  passengers: PassengerDetail[];
  totalFare: number;
  paymentMethod: "UPI" | "Card" | "NetBanking";
  status: BookingStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  type: "delay" | "booking" | "offer" | "sos";
  title: string;
  message: string;
  pnr?: string;
  timeAgo: string;
  read: boolean;
  createdAt: string;
}

export interface DriverProfile {
  id: string;
  name: string;
  badgeNumber: string;
  assignedBusId: string;
  assignedBusCode: string;
  route: string;
  nextStop: string;
  eta: string;
  shift: string;
  status: "On Duty" | "In Transit" | "Off Duty";
  rating: number;
}

export interface DriverTripHistoryItem {
  id: string;
  date: string;
  route: string;
  busCode: string;
  duration: string;
  distanceKm: number;
  passengersCount: number;
  status: "Completed";
}

export interface SosAlert {
  id: string;
  source: "Driver" | "Passenger";
  sourceId: string;
  busCode: string;
  route: string;
  reason: string;
  severity: "Critical" | "High" | "Medium";
  locationLabel: string;
  lat: number;
  lng: number;
  timestamp: string;
  status: "Active" | "Acknowledged" | "Resolved";
}

export interface RouteRecord {
  id: string;
  code: string;
  origin: string;
  destination: string;
  distanceKm: number;
  avgDuration: string;
  stopsCount: number;
  activeBuses: number;
  dailyRidership: number;
  onTimeRate: number;
}

export interface ScheduleRecord {
  id: string;
  route: string;
  busCode: string;
  category: BusCategory;
  driverName: string;
  departure: string;
  arrival: string;
  frequency: string;
  status: "Scheduled" | "Running" | "Delayed" | "Completed";
}

export interface DelayPredictionRecord {
  id: string;
  busCode: string;
  route: string;
  scheduledEta: string;
  predictedEta: string;
  predictedDelayMin: number;
  confidencePct: number;
  reason: string;
  risk: "Low" | "Medium" | "High";
}

export interface FeedbackRecord {
  id: string;
  passengerName: string;
  route: string;
  busCode: string;
  rating: number;
  sentiment: "Positive" | "Neutral" | "Negative";
  comment: string;
  date: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Fleet Dispatcher" | "Operations Analyst" | "Safety Officer";
  depot: string;
  status: "Active" | "Inactive";
  lastActive: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}
