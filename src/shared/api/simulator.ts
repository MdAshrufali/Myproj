import { useEffect } from "react";
import { useAppStore } from "../../store/useAppStore";

/** Simulated real-time telemetry channel updating bus GPS, ETAs, and speeds across all 3 apps */
export function useRealtimeTelemetry() {
  const tickSimulation = useAppStore((s) => s.tickSimulation);

  useEffect(() => {
    const id = window.setInterval(() => {
      tickSimulation();
    }, 4500);
    return () => window.clearInterval(id);
  }, [tickSimulation]);
}
