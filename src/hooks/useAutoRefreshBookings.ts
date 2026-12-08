import { useEffect, useRef } from "react";
import { useBookingStore } from "../store/bookingStore";
import { useRulesStore } from "../store/rulesStore";

const MIN_REFRESH_INTERVAL_MS = 15_000;

/**
 * Refresca automáticamente la disponibilidad de horarios y el reglamento
 * cuando la pestaña recupera visibilidad, evitando mostrar datos obsoletos.
 */
export function useAutoRefreshBookings(): void {
  const fetchBookings = useBookingStore((state) => state.fetchBookings);
  const fetchRules = useRulesStore((state) => state.fetchRules);
  const lastRefreshRef = useRef<number>(0);

  useEffect(() => {
    lastRefreshRef.current = Date.now();

    const triggerRefresh = () => {
      if (document.visibilityState !== "visible") return;

      const now = Date.now();
      if (now - lastRefreshRef.current < MIN_REFRESH_INTERVAL_MS) {
        return;
      }

      lastRefreshRef.current = now;
      fetchBookings().catch(() => {});
      fetchRules().catch(() => {});
    };

    document.addEventListener("visibilitychange", triggerRefresh);
    window.addEventListener("focus", triggerRefresh);

    return () => {
      document.removeEventListener("visibilitychange", triggerRefresh);
      window.removeEventListener("focus", triggerRefresh);
    };
  }, [fetchBookings, fetchRules]);
}
