import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

test("All required Passenger, Driver, and Admin routes exist in App.tsx", () => {
  const appSource = fs.readFileSync(path.join(rootDir, "src/App.tsx"), "utf8");

  const requiredRoutes = [
    "/welcome",
    "/home",
    "/buses",
    "/buses/:id/seats",
    "/book/passengers",
    "/book/payment",
    "/booking/confirmed",
    "/track",
    "/track/:pnr",
    "/assistant",
    "/emergency",
    "/stops",
    "/planner",
    "/tickets",
    "/tickets/:pnr",
    "/notifications",
    "/settings",
    "/occupancy",
    "/driver/login",
    "/driver/dashboard",
    "/driver/passenger-count",
    "/driver/trip",
    "/driver/active",
    "/driver/gps",
    "/driver/gps-status",
    "/driver/history",
    "/driver/sos",
    "/admin/login",
    "/admin",
    "/admin/buses",
    "/admin/routes",
    "/admin/schedule",
    "/admin/bookings",
    "/admin/tracking",
    "/admin/analytics",
    "/admin/copilot",
    "/admin/reports",
    "/admin/settings",
    "/admin/drivers",
    "/admin/alerts",
    "/admin/predictions",
    "/admin/feedback",
    "/admin/users",
  ];

  for (const route of requiredRoutes) {
    assert.ok(
      appSource.includes(`path="${route}"`),
      `Expected route ${route} to be registered in src/App.tsx`
    );
  }
});

test("Reusable component library exports all 12 core components", () => {
  const uiIndex = fs.readFileSync(path.join(rootDir, "src/shared/ui/index.ts"), "utf8");
  const expectedFiles = [
    "Button",
    "Card",
    "Header",
    "BottomNav",
    "Input",
    "SeatButton",
    "SeatMap",
    "BusCard",
    "MapView",
    "Chip",
    "Toast",
    "Sheet",
  ];
  for (const name of expectedFiles) {
    assert.ok(
      uiIndex.includes(`./${name}`),
      `Expected ${name} to be exported from src/shared/ui/index.ts`
    );
  }
});

test("Passenger flow has no login/signup requirement and max 4 seat limit is enforced", () => {
  const welcomeSrc = fs.readFileSync(
    path.join(rootDir, "src/features/passenger/WelcomePage.tsx"),
    "utf8"
  );
  const settingsSrc = fs.readFileSync(
    path.join(rootDir, "src/features/passenger/SettingsPage.tsx"),
    "utf8"
  );
  const storeSrc = fs.readFileSync(
    path.join(rootDir, "src/store/useAppStore.ts"),
    "utf8"
  );

  assert.ok(welcomeSrc.includes('t("welcome.badge")'));
  assert.ok(!/Logout/i.test(settingsSrc.replace(/\{\/\*.*?\*\/\}/g, "")));
  assert.ok(
    storeSrc.includes("selectedSeats.length >= 4"),
    "Store must enforce max 4 seats"
  );
  assert.ok(
    storeSrc.includes("5 * 60 * 1000"),
    "Store must hold selected seats for 5 minutes"
  );
});

test("Production build output dist/index.html exists after build", () => {
  const distHtml = path.join(rootDir, "dist/index.html");
  assert.ok(fs.existsSync(distHtml), "dist/index.html should exist");
});
