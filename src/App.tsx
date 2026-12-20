import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "./shared/api/query";
import { I18nProvider } from "./i18n";
import { ToastContainer } from "./shared/ui";
import { useAppStore } from "./store/useAppStore";
import { useRealtimeTelemetry } from "./shared/api/simulator";

// Passenger screens
import { WelcomePage } from "./features/passenger/WelcomePage";
import { HomePage } from "./features/passenger/HomePage";
import { BusesPage } from "./features/passenger/BusesPage";
import { SeatSelectionPage } from "./features/passenger/SeatSelectionPage";
import { PassengersPage } from "./features/passenger/PassengersPage";
import { PaymentPage } from "./features/passenger/PaymentPage";
import { BookingConfirmedPage } from "./features/passenger/BookingConfirmedPage";
import { TicketDetailPage } from "./features/passenger/TicketDetailPage";
import { LiveTrackingPage } from "./features/passenger/LiveTrackingPage";
import { AssistantPage } from "./features/passenger/AssistantPage";
import { EmergencyPage } from "./features/passenger/EmergencyPage";
import { NearbyStopsPage } from "./features/passenger/NearbyStopsPage";
import { PlannerPage } from "./features/passenger/PlannerPage";
import { TicketsPage } from "./features/passenger/TicketsPage";
import { NotificationsPage } from "./features/passenger/NotificationsPage";
import { SettingsPage } from "./features/passenger/SettingsPage";
import { PassengerOccupancyPage } from "./features/passenger/PassengerOccupancyPage";

// Driver screens (8 screens)
import { DriverLoginPage } from "./features/driver/DriverLoginPage";
import { DriverDashboardPage } from "./features/driver/DriverDashboardPage";
import { DriverTripPage } from "./features/driver/DriverTripPage";
import { DriverActivePage } from "./features/driver/DriverActivePage";
import { DriverGpsPage } from "./features/driver/DriverGpsPage";
import { DriverGpsStatusPage } from "./features/driver/DriverGpsStatusPage";
import { DriverHistoryPage } from "./features/driver/DriverHistoryPage";
import { DriverSosPage } from "./features/driver/DriverSosPage";
import { DriverPassengerCountPage } from "./features/driver/DriverPassengerCountPage";

// Admin screens (login + 15 pages)
import { AdminLoginPage } from "./features/admin/AdminLoginPage";
import { AdminOverviewPage } from "./features/admin/AdminOverviewPage";
import {
  AdminBookingsPage,
  AdminBusesPage,
  AdminDriversPage,
  AdminRoutesPage,
  AdminSchedulePage,
  AdminUsersPage,
} from "./features/admin/AdminManagementPages";
import {
  AdminAlertsPage,
  AdminAnalyticsPage,
  AdminCopilotPage,
  AdminFeedbackPage,
  AdminPredictionsPage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminTrackingPage,
} from "./features/admin/AdminOperationsPages";

function AppShell() {
  useRealtimeTelemetry();
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <Routes>
        <Route path="/" element={<Navigate to="/welcome" replace />} />

        {/* Passenger Routes (No login required) */}
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/buses" element={<BusesPage />} />
        <Route path="/buses/:id/seats" element={<SeatSelectionPage />} />
        <Route path="/book/passengers" element={<PassengersPage />} />
        <Route path="/book/payment" element={<PaymentPage />} />
        <Route path="/booking/confirmed" element={<BookingConfirmedPage />} />
        <Route path="/track" element={<LiveTrackingPage />} />
        <Route path="/track/:pnr" element={<LiveTrackingPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/emergency" element={<EmergencyPage />} />
        <Route path="/stops" element={<NearbyStopsPage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/tickets" element={<TicketsPage />} />
        <Route path="/tickets/:pnr" element={<TicketDetailPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/occupancy" element={<PassengerOccupancyPage />} />

        {/* Driver Routes (8 screens) */}
        <Route path="/driver" element={<Navigate to="/driver/login" replace />} />
        <Route path="/driver/login" element={<DriverLoginPage />} />
        <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
        <Route path="/driver/passenger-count" element={<DriverPassengerCountPage />} />
        <Route path="/driver/trip" element={<DriverTripPage />} />
        <Route path="/driver/active" element={<DriverActivePage />} />
        <Route path="/driver/gps" element={<DriverGpsPage />} />
        <Route path="/driver/gps-status" element={<DriverGpsStatusPage />} />
        <Route path="/driver/history" element={<DriverHistoryPage />} />
        <Route path="/driver/sos" element={<DriverSosPage />} />

        {/* Admin Dashboard Routes (Login + 15 pages) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminOverviewPage />} />
        <Route path="/admin/buses" element={<AdminBusesPage />} />
        <Route path="/admin/routes" element={<AdminRoutesPage />} />
        <Route path="/admin/schedule" element={<AdminSchedulePage />} />
        <Route path="/admin/bookings" element={<AdminBookingsPage />} />
        <Route path="/admin/tracking" element={<AdminTrackingPage />} />
        <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
        <Route path="/admin/copilot" element={<AdminCopilotPage />} />
        <Route path="/admin/reports" element={<AdminReportsPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
        <Route path="/admin/drivers" element={<AdminDriversPage />} />
        <Route path="/admin/alerts" element={<AdminAlertsPage />} />
        <Route path="/admin/predictions" element={<AdminPredictionsPage />} />
        <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />

        <Route path="*" element={<Navigate to="/welcome" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <QueryClientProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </QueryClientProvider>
    </I18nProvider>
  );
}
