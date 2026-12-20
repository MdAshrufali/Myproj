# Smart APSRTC — AI-Driven Intelligent Decision Support Framework for Public Transportation Management

A multi-portal React + TypeScript + Tailwind CSS frontend application comprising three integrated applications in one codebase:
1. **Passenger Mobile App** (16 routes, free & zero-login booking flow, seat selection, live GPS tracking, AI assistant, SOS safety, English & Telugu)
2. **Driver Mobile App** (8 routes, navy header, assigned bus & shift workflow, live trip timer, GPS diagnostics, trip history, live SOS dispatch)
3. **Admin Web Dashboard** (Login + 15 full-width operations pages with live SOS alerts, fleet map, Recharts analytics, AI Operations Copilot, and searchable/sortable/paginated data tables)

---

## Setup & Scripts

```bash
# Install dependencies (when online)
npm install

# Start development server
npm run dev

# Type-check & build production bundle
npm run build

# Run automated booking, driver, and SOS smoke tests
npm test
```

> **Note on Environment / Backend Swap**: The API layer in `src/shared/api/client.ts` routes requests to an in-memory mock backend (`src/shared/api/fixtures.ts`) by default. Setting `VITE_API_BASE_URL` switches `apiRequest` to standard `fetch` calls for AWS API Gateway / Lambda integration without modifying UI components.

---

## Folder Structure

```text
src/
├── features/
│   ├── passenger/   # 16 passenger screens + PassengerLayout
│   ├── driver/      # 8 driver screens + DriverLayout
│   └── admin/       # AdminLogin + 15 dashboard pages + DataTable + AdminLayout
├── shared/
│   ├── api/         # client.ts, query.ts, fixtures.ts, simulator.ts
│   ├── types/       # Strict domain TypeScript interfaces
│   └── ui/          # Reusable component library (Button, Card, Header, BottomNav, Input, SeatMap, SeatButton, BusCard, MapView, Chip, Toast, Sheet, PhoneShell, QrCode)
├── store/           # Persisted store (sessionStorage) synced across all 3 portals
└── i18n/            # English (en) & Telugu (te) translations
```

---

## Route Map

### Passenger App (No Login Required)
| Route | Screen |
| :--- | :--- |
| `/welcome` | Splash + Onboarding ("Free for every passenger, no login needed") |
| `/home` | Route Search, Boarding Stop, Quick Tiles & AI Banner |
| `/buses` | Available Buses (Express, Super Luxury, Deluxe) + Fare Comparison Sheet |
| `/buses/:id/seats` | 2+2 Seat Selection (Image 1 layout, max 4 seats, 05:00 hold countdown) |
| `/book/passengers` | Per-seat Passenger Details & Ladies Seat Validation |
| `/book/payment` | Fare Summary & Simulated Checkout (UPI / Card / NetBanking) |
| `/booking/confirmed` | Confirmation Animation, QR Ticket & PNR |
| `/tickets` | My Bookings (Upcoming / Past / Cancelled + Cancel Dialog) |
| `/tickets/:pnr` | Digital E-Ticket Detail & Live Track Link |
| `/track`, `/track/:pnr` | Live Bus Map, Arriving Bubble, Next Stop & Progress Line |
| `/assistant` | AI Assistant Chat with Suggestion Chips & Typing Indicator |
| `/emergency` | SOS Emergency Button, Nearby Services & Call 108 |
| `/stops` | Nearby Stops Map & Distance List (Sets Boarding Point) |
| `/planner` | Smart Journey Planner (AI Best / Lowest Fare / Fastest) |
| `/notifications` | Delay Alerts, Booking Confirmations & Offers (Mark All Read) |
| `/settings` | English / Telugu Switch, Dark Mode, Travel Preferences (No Logout) |

### Driver App (8 Screens)
| Route | Screen |
| :--- | :--- |
| `/driver/login` | Driver Sign-in (`DRV-1042`) |
| `/driver/dashboard` | Assigned Bus (`AP 39 Z 1234`), Shift & Start Trip |
| `/driver/trip` | Route, Next Stop, ETA & Begin Trip |
| `/driver/active` | Running Live Trip Timer & End Trip (Logs to History) |
| `/driver/gps` | Live GPS Map & Speed |
| `/driver/gps-status` | Signal Bars & 3m Accuracy Diagnostics |
| `/driver/history` | Completed Trips Log |
| `/driver/sos` | Live SOS Alert Dispatch (Appears on Admin Dashboard) |

### Admin Web Dashboard (Login + 15 Pages)
`/admin/login`, `/admin` (Overview), `/admin/buses`, `/admin/routes`, `/admin/schedule`, `/admin/bookings`, `/admin/tracking`, `/admin/analytics`, `/admin/copilot`, `/admin/reports`, `/admin/settings`, `/admin/drivers`, `/admin/alerts`, `/admin/predictions`, `/admin/feedback`, `/admin/users`.

---

## Application Flow Diagram

```mermaid
flowchart LR
    W["/welcome"] --> H["/home"]
    H --> B["/buses"]
    B --> S["/buses/:id/seats (5m Hold)"]
    S --> P["/book/passengers"]
    P --> PAY["/book/payment"]
    PAY --> CONF["/booking/confirmed (PNR + QR)"]
    CONF --> T["/tickets & /tickets/:pnr"]
    T --> TRK["/track/:pnr"]
    H --> ST["/stops"] --> H
    H --> PL["/planner"] --> S
    H --> AI["/assistant"]
    H --> SOS["/emergency"] --> ADM_SOS["/admin/alerts (Live SOS)"]

    DL["/driver/login"] --> DD["/driver/dashboard"] --> DT["/driver/trip"] --> DA["/driver/active"] --> DH["/driver/history"]
    DD --> DSOS["/driver/sos"] --> ADM_SOS
```

