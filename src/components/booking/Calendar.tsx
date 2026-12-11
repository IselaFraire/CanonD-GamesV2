import React, { useEffect, useMemo } from "react";
import { Check } from "lucide-react";
import { useBookingStore } from "../../store/bookingStore";
import { useCurrentTime } from "../../hooks/useCurrentTime";
import {
  formatDateDMY,
  formatDateToISO,
  getCurrentWeekRange,
  getDefaultBookingDate,
  isDateWithinAllowedBookingWeek,
} from "../../utils/dateUtils";

interface WeekDayItem {
  dateISO: string;
  dateDMY: string;
  dayName: string;
  relativeTag: string;
  isPast: boolean;
  isDisabled: boolean;
  statusNote: string;
}

const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export const Calendar: React.FC = () => {
  const now = useCurrentTime();
  const { selectedMachine, selectedDate, setSelectedDate } = useBookingStore();

  useEffect(() => {
    if (!selectedDate || !isDateWithinAllowedBookingWeek(selectedDate, now)) {
      const fallback = getDefaultBookingDate(now);
      if (selectedDate !== fallback) {
        setSelectedDate(fallback);
      }
    }
  }, [selectedDate, setSelectedDate, now]);

  const weekDays = useMemo<WeekDayItem[]>(() => {
    const { startOfWeek, endOfWeek } = getCurrentWeekRange(now);
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const todayISO = formatDateToISO(today);
    const tomorrowISO = formatDateToISO(tomorrow);

    const items: WeekDayItem[] = [];
    const cursor = new Date(startOfWeek);

    while (cursor <= endOfWeek) {
      const dateISO = formatDateToISO(cursor);
      const isSunday = cursor.getDay() === 0;
      const isPast = cursor < today;
      const isAllowed = isDateWithinAllowedBookingWeek(cursor, now);

      const relativeTag = isSunday
        ? "Cerrado"
        : dateISO === todayISO
          ? "Hoy"
          : dateISO === tomorrowISO
            ? "Mañana"
            : "Esta sem.";

      const statusNote = isSunday
        ? "Sin servicio"
        : isPast
          ? "Finalizado"
          : "Abierto";

      items.push({
        dateISO,
        dateDMY: formatDateDMY(dateISO),
        dayName: DAY_NAMES[cursor.getDay()],
        relativeTag,
        isPast,
        isDisabled: !isAllowed,
        statusNote,
      });

      cursor.setDate(cursor.getDate() + 1);
    }

    return items;
  }, [now]);

  const isM1 = selectedMachine === "machine-1";
  const isValidSelection =
    Boolean(selectedDate) && isDateWithinAllowedBookingWeek(selectedDate, now);
  const selectedClasses = isM1
    ? "border-neon-pink bg-neon-pink/15 text-white shadow-[0_0_16px_rgba(255,42,119,0.3)]"
    : "border-neon-cyan bg-neon-cyan/15 text-white shadow-[0_0_16px_rgba(0,229,255,0.3)]";

  return (
    <section
      id="booking-step-3"
      className="p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-xl scroll-mt-24"
    >
      <div className="flex items-center gap-2.5 mb-2.5">
        <span
          className={`w-7 h-7 rounded-full border text-xs font-black flex items-center justify-center shrink-0 ${
            isValidSelection
              ? "bg-neon-green/20 border-neon-green text-neon-green"
              : "bg-neon-yellow/15 border-neon-yellow text-neon-yellow"
          }`}
        >
          {isValidSelection ? <Check className="w-4 h-4" /> : "3"}
        </span>
        <h2 className="text-lg sm:text-xl font-black text-white">
          3. ¿Qué día vienes?
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {weekDays.map((day) => {
          const isSelected = selectedDate === day.dateISO && !day.isDisabled;
          return (
            <button
              key={day.dateISO}
              type="button"
              disabled={day.isDisabled}
              onClick={() => setSelectedDate(day.dateISO)}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                day.isPast ? "hidden md:flex" : "flex"
              } flex-col items-center justify-center ${
                isSelected
                  ? selectedClasses
                  : day.isDisabled
                    ? "border-dashed border-white/10 bg-black/30 opacity-40 cursor-not-allowed"
                    : "border-white/15 bg-surface-elevated/60 text-white hover:border-white/35 cursor-pointer"
              }`}
            >
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider ${
                  day.relativeTag === "Cerrado"
                    ? "text-rose-400"
                    : "text-neon-yellow"
                }`}
              >
                {day.relativeTag}
              </span>
              <strong className="text-sm font-black mt-0.5">
                {day.dayName}
              </strong>
              <span className="text-[11px] text-zinc-300 mt-0.5">
                {day.dateDMY}
              </span>
              <span
                className={`text-[10px] font-bold mt-0.5 ${
                  day.isDisabled ? "text-zinc-400" : "text-status-available"
                }`}
              >
                {day.statusNote}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
