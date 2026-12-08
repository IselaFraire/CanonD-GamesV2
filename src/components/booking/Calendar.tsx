import React, { useEffect, useState } from "react";
import { useBookingStore } from "../../store/bookingStore";
import {
  formatDateDMY,
  formatDateToISO,
  getCurrentWeekRange,
  getDefaultBookingDate,
  isDateWithinAllowedBookingWeek,
} from "../../utils/dateUtils";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export const Calendar: React.FC = () => {
  const { selectedMachine, selectedDate, setSelectedDate } = useBookingStore();

  const isMachine1 = selectedMachine === "machine-1";
  const selectedDayClasses = isMachine1
    ? "bg-[#ff2a75]/20 border border-[#ff2a75] text-[#ff2a75] font-bold shadow-[0_0_12px_rgba(255,42,119,0.35)] scale-105"
    : "bg-[#00e5ff]/20 border border-[#00e5ff] text-[#00e5ff] font-bold shadow-[0_0_12px_rgba(0,229,255,0.35)] scale-105";

  // Fecha base para la navegación del mes visualizado
  const [viewDate, setViewDate] = useState(() => {
    const initialDate =
      selectedDate && isDateWithinAllowedBookingWeek(selectedDate)
        ? selectedDate
        : getDefaultBookingDate();
    const [y, m, d] = initialDate.split("-").map(Number);
    return new Date(y, m - 1, d || 1);
  });

  // Si el día cambió mientras la pestaña estaba abierta o quedó una fecha vencida, actualizar al día hábil actual
  useEffect(() => {
    if (!selectedDate || !isDateWithinAllowedBookingWeek(selectedDate)) {
      const fallbackDate = getDefaultBookingDate();
      if (selectedDate !== fallbackDate) {
        setSelectedDate(fallbackDate);
        const [fy, fm, fd] = fallbackDate.split("-").map(Number);
        setViewDate(new Date(fy, fm - 1, fd || 1));
      }
    }
  }, [selectedDate, setSelectedDate]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth(); // 0-indexed

  // Primer día del mes y total de días
  const firstDayOfMonth = new Date(year, month, 1);
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  // Ajuste para que la semana empiece en Lunes (0: Lun, ..., 6: Dom)
  const startDayOffset = (firstDayOfMonth.getDay() + 6) % 7;

  // Hoy a las 00:00:00 para deshabilitar fechas pasadas
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Rango de la semana actual permitida (Lunes a Domingo)
  const { startOfWeek, endOfWeek } = getCurrentWeekRange();
  const weekRangeLabel = `${formatDateDMY(formatDateToISO(startOfWeek))} al ${formatDateDMY(formatDateToISO(endOfWeek))}`;

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const formatToISO = (day: number) => {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
  };

  const monthName = viewDate.toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="w-full p-4 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 shadow-2xl flex flex-col gap-1">
      {/* Encabezado: Mes, Año y Controles */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="text-sm text-white font-bold capitalize">
          {monthName}
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="w-7 h-7 flex items-center justify-center text-xs rounded border border-white/10 bg-white/5 hover:border-[#ffe600] hover:text-[#ffe600] text-white transition-colors"
            title="Mes anterior"
          >
            &lt;
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="w-7 h-7 flex items-center justify-center text-xs rounded border border-white/10 bg-white/5 hover:border-[#ffe600] hover:text-[#ffe600] text-white transition-colors"
            title="Mes siguiente"
          >
            &gt;
          </button>
        </div>
      </div>

      {/* Días de la semana (Lunes a Domingo) */}
      <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] text-white uppercase">
        {WEEKDAYS.map((wd, i) => (
          <div
            key={wd}
            className={i === 6 ? "text-red-400/70 font-semibold" : ""}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Cuadrícula de los días del mes */}
      <div className="grid grid-cols-7">
        {/* Espacios vacíos antes del día 1 */}
        {Array.from({ length: startDayOffset }).map((_, idx) => (
          <div key={`empty-${idx}`} className="h-9 w-full" />
        ))}

        {/* Celdas de cada día */}
        {Array.from({ length: totalDaysInMonth }).map((_, idx) => {
          const dayNumber = idx + 1;
          const cellDate = new Date(year, month, dayNumber);
          cellDate.setHours(0, 0, 0, 0);

          const isSunday = cellDate.getDay() === 0;
          const isAllowedWeek = isDateWithinAllowedBookingWeek(cellDate);
          const isDisabled = !isAllowedWeek;

          const dateStr = formatToISO(dayNumber);
          const isSelected = selectedDate === dateStr;

          // Tooltip descriptivo del motivo si está deshabilitado
          const disabledReason = isSunday
            ? "Domingos cerrados/inactivos"
            : cellDate < today
              ? "Fecha pasada"
              : "Solo se permite reservar en la semana en curso";

          return (
            <button
              key={dayNumber}
              type="button"
              disabled={isDisabled}
              onClick={() => setSelectedDate(dateStr)}
              title={isDisabled ? disabledReason : undefined}
              className={`h-9 w-full rounded font-bold text-xs flex items-center justify-center transition-all ${
                isSelected && !isDisabled
                  ? selectedDayClasses
                  : isDisabled
                    ? "opacity-20 cursor-not-allowed text-zinc-100 line-through"
                    : "text-white border border-white/5 hover:border-white/30 hover:bg-white/5"
              }`}
            >
              {dayNumber}
            </button>
          );
        })}
      </div>

      {/* Pie explicativo con regla de negocio de reserva semanal */}
      <div className="flex flex-col gap-1 border-t border-white/5 pt-2 text-[10px] font-bold">
        <div className="flex items-center justify-between text-zinc-400">
          <span className="text-[#ffe600] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ffe600] animate-pulse"></span>
            Semana activa: {weekRangeLabel}
          </span>
          <span>
            Fecha:{" "}
            <strong className="text-zinc-200">
              {selectedDate ? formatDateDMY(selectedDate) : "Sin elegir"}
            </strong>
          </span>
        </div>
        <div className="flex items-center justify-between text-zinc-500 text-[9.5px]">
          <span>* Reservas habilitadas únicamente para la semana en curso</span>
          <span className="text-red-400/80">* Domingos inactivos</span>
        </div>
      </div>
    </div>
  );
};
