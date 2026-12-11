import React, { useState, useRef, useEffect } from "react";
import {
  FaCalendarAlt,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { formatDateDMY } from "../../utils/dateUtils";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

interface DatePickerCustomProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  label?: string;
  labelClassName?: string;
  placeholder?: string;
  colorScheme?: "pink" | "cyan" | "amber";
  align?: "left" | "right";
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
}

export const DatePickerCustom: React.FC<DatePickerCustomProps> = ({
  value,
  onChange,
  label = "Fecha específica",
  labelClassName = "block text-zinc-400 mb-1 font-medium",
  placeholder = "dd/mm/aaaa",
  colorScheme = "pink",
  align = "left",
  className = "",
  buttonClassName = "",
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fecha base para la navegación del mes visualizado en el calendario
  const [viewDate, setViewDate] = useState(() => {
    if (value) {
      const [y, m, d] = value.split("-").map(Number);
      if (y && m && d) return new Date(y, m - 1, d);
    }
    return new Date();
  });

  // Sincronizar vista si cambia el valor externamente
  useEffect(() => {
    if (value) {
      const [y, m, d] = value.split("-").map(Number);
      if (y && m && d) {
        setViewDate(new Date(y, m - 1, d));
      }
    }
  }, [value]);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayValue = value ? formatDateDMY(value) : "";
  const isPink = colorScheme === "pink";
  const isAmber = colorScheme === "amber";

  const activeBorderAndShadow = isAmber
    ? "border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.35)]"
    : isPink
      ? "border-neon-pink shadow-[0_0_15px_rgba(255,42,119,0.35)]"
      : "border-neon-cyan shadow-[0_0_15px_rgba(0,229,255,0.35)]";

  const dotColor = isAmber
    ? "bg-amber-400"
    : isPink
      ? "bg-neon-pink"
      : "bg-neon-cyan";
  const iconColor = isAmber
    ? "text-amber-400"
    : isPink
      ? "text-neon-pink"
      : "text-neon-cyan";

  const selectedDayClasses = isAmber
    ? "bg-amber-500 text-black font-black shadow-[0_0_12px_rgba(245,158,11,0.6)] scale-105"
    : isPink
      ? "bg-neon-pink/25 border border-neon-pink text-neon-pink font-bold shadow-[0_0_12px_rgba(255,42,119,0.35)] scale-105"
      : "bg-neon-cyan/25 border border-neon-cyan text-neon-cyan font-bold shadow-[0_0_12px_rgba(0,229,255,0.35)] scale-105";

  const hoverDayClasses = isAmber
    ? "hover:border-amber-500/60 hover:text-amber-300 hover:bg-amber-500/10"
    : isPink
      ? "hover:border-neon-pink/60 hover:text-neon-pink hover:bg-neon-pink/10"
      : "hover:border-neon-cyan/60 hover:text-neon-cyan hover:bg-neon-cyan/10";

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth(); // 0-indexed

  // Primer día del mes y total de días
  const firstDayOfMonth = new Date(year, month, 1);
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  // Ajuste para que la semana empiece en Lunes (0: Lun, ..., 6: Dom)
  const startDayOffset = (firstDayOfMonth.getDay() + 6) % 7;

  // Hoy a las 00:00:00 para destacar el día actual
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleSelectDay = (dayNumber: number) => {
    const isoDate = formatToISO(dayNumber);
    onChange(isoDate);
    setIsOpen(false);
  };

  const handleSelectToday = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(todayISO);
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && <label className={labelClassName}>{label}</label>}

      {/* Botón Trigger del Selector */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={`group w-full px-4 py-3 rounded-lg bg-surface-elevated/80 border text-zinc-100 text-sm outline-none transition-all flex items-center justify-between cursor-pointer ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } ${
          isOpen
            ? activeBorderAndShadow
            : "border-white/10 hover:border-white/25"
        } ${buttonClassName}`}
      >
        <div className="flex items-center gap-2 truncate">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 transition-opacity ${
              displayValue ? dotColor : "bg-zinc-500 opacity-60"
            }`}
          />
          <span
            className={`truncate font-medium ${
              displayValue ? "text-white" : "text-zinc-500"
            }`}
          >
            {displayValue || placeholder}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {value && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onChange("");
                }
              }}
              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Limpiar fecha"
            >
              <FaTimes className="text-xs" />
            </span>
          )}

          <FaCalendarAlt
            className={`text-xs transition-colors duration-200 ${
              isOpen || displayValue
                ? iconColor
                : "text-zinc-400 group-hover:text-zinc-200"
            }`}
          />
        </div>
      </button>

      {/* Desplegable del Calendario Neón / Cyberpunk */}
      {isOpen && (
        <div
          className={`absolute ${
            align === "right"
              ? "right-0 max-w-[calc(100vw-2rem)]"
              : "left-0 max-w-[calc(100vw-2rem)]"
          } mt-2 w-72 sm:w-80 p-3.5 sm:p-4 rounded-2xl bg-surface-elevated/98 backdrop-blur-xl border shadow-[0_15px_45px_rgba(0,0,0,0.9)] z-[100] animate-in fade-in duration-150 ${
            isAmber
              ? "border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.25)]"
              : isPink
                ? "border-neon-pink/40 shadow-[0_0_25px_rgba(255,42,119,0.25)]"
                : "border-neon-cyan/40 shadow-[0_0_25px_rgba(0,229,255,0.25)]"
          }`}
        >
          {/* Encabezado: Mes, Año y Controles */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <span
              className={`text-sm font-black capitalize tracking-wide ${
                isAmber
                  ? "text-amber-400"
                  : isPink
                    ? "text-neon-pink"
                    : "text-neon-cyan"
              }`}
            >
              {monthName}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-7 h-7 flex items-center justify-center text-xs rounded-lg border border-white/10 bg-white/5 hover:border-white/30 text-zinc-300 hover:text-white transition-all cursor-pointer active:scale-95"
                title="Mes anterior"
              >
                <FaChevronLeft className="text-[10px]" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-7 h-7 flex items-center justify-center text-xs rounded-lg border border-white/10 bg-white/5 hover:border-white/30 text-zinc-300 hover:text-white transition-all cursor-pointer active:scale-95"
                title="Mes siguiente"
              >
                <FaChevronRight className="text-[10px]" />
              </button>
            </div>
          </div>

          {/* Días de la semana */}
          <div className="grid grid-cols-7 gap-1 text-center font-black text-[10px] text-zinc-400 uppercase mb-2">
            {WEEKDAYS.map((wd, i) => (
              <div
                key={wd}
                className={
                  i >= 5
                    ? isAmber
                      ? "text-amber-400/90 font-bold"
                      : "text-red-400/90 font-bold"
                    : ""
                }
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Cuadrícula de días */}
          <div className="grid grid-cols-7 gap-1">
            {/* Espacios vacíos antes del día 1 */}
            {Array.from({ length: startDayOffset }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-8 w-full" />
            ))}

            {/* Celdas de los días */}
            {Array.from({ length: totalDaysInMonth }).map((_, idx) => {
              const dayNumber = idx + 1;
              const dateStr = formatToISO(dayNumber);
              const isSelected = value === dateStr;
              const isToday = dateStr === todayISO;

              return (
                <button
                  key={dayNumber}
                  type="button"
                  onClick={() => handleSelectDay(dayNumber)}
                  className={`h-8 w-full rounded-lg font-bold text-xs flex items-center justify-center transition-all cursor-pointer relative ${
                    isSelected
                      ? selectedDayClasses
                      : "text-zinc-200 border border-white/5 hover:bg-white/10 " +
                        hoverDayClasses
                  } ${isToday && !isSelected ? "border-white/40 text-white font-black" : ""}`}
                >
                  {dayNumber}
                  {isToday && !isSelected && (
                    <span
                      className={`absolute bottom-1 w-1 h-1 rounded-full ${dotColor}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Pie: Accesos rápidos y limpiar */}
          <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-3 text-xs">
            <button
              type="button"
              onClick={handleSelectToday}
              className={`font-black hover:underline cursor-pointer flex items-center gap-1 ${
                isAmber
                  ? "text-amber-400"
                  : isPink
                    ? "text-neon-pink"
                    : "text-neon-cyan"
              }`}
            >
              • Hoy
            </button>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                }}
                className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-[11px] font-semibold"
              >
                Limpiar fecha
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
