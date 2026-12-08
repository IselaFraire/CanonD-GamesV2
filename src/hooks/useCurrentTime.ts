import { useEffect, useState } from "react";

/**
 * Mantiene la fecha y hora actual sincronizada periódicamente y al recuperar el foco,
 * permitiendo deshabilitar bloques horarios vencidos (ej. tras las 10:00 PM) sin recargar.
 */
export function useCurrentTime(intervalMs: number = 30_000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const syncNow = () => setNow(new Date());

    const timerId = window.setInterval(syncNow, intervalMs);
    window.addEventListener("focus", syncNow);
    document.addEventListener("visibilitychange", syncNow);

    return () => {
      window.clearInterval(timerId);
      window.removeEventListener("focus", syncNow);
      document.removeEventListener("visibilitychange", syncNow);
    };
  }, [intervalMs]);

  return now;
}
