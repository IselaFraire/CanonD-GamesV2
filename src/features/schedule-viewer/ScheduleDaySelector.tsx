import React from "react";
import { FaCalendarAlt } from "react-icons/fa";
import type { DayOption } from "./machineScheduleConfig";

interface ScheduleDaySelectorProps {
  days: DayOption[];
  activeDate: string;
  onSelectDate: (dateISO: string) => void;
}

export const ScheduleDaySelector: React.FC<ScheduleDaySelectorProps> = ({
  days,
  activeDate,
  onSelectDate,
}) => {
  return (
    <div className="bg-black/50 backdrop-blur-md border border-white/10 rounded-xl p-3 sm:p-4 mb-6 shadow-xl">
      <div className="flex items-center justify-between mb-3 text-sm text-zinc-400">
        <span className="flex items-center gap-2 font-bold text-white">
          <FaCalendarAlt className="text-neon-cyan" />
          Selecciona un día de la semana
        </span>
        <span className="text-[11px] text-zinc-500 hidden sm:inline">
          *Domingos cerrado
        </span>
      </div>

      {/* Carrusel de días horizontal táctil */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {days.map((day) => {
          const isSelected = activeDate === day.dateISO;
          return (
            <button
              key={day.dateISO}
              type="button"
              onClick={() => onSelectDate(day.dateISO)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border text-xs transition-all relative cursor-pointer ${
                isSelected
                  ? "bg-neon-cyan/20 border-neon-cyan text-white shadow-[0_0_12px_rgba(0,229,255,0.35)] scale-[1.02]"
                  : "bg-white/5 border-white/10 text-zinc-300 hover:border-white/30 hover:bg-white/10 hover:text-white"
              }`}
            >
              {day.isToday && (
                <span className="absolute -top-1.5 px-1 rounded bg-neon-yellow text-black text-[9px] font-black uppercase tracking-tighter shadow-[0_0_8px_rgba(255,230,0,0.5)]">
                  Hoy
                </span>
              )}
              <span className="text-[11px] uppercase text-white font-medium">
                {day.dayLabel}
              </span>
              <span className="text-base font-black mt-0.5">
                {day.dayNumber}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
