import React from "react";
import { FaChevronDown } from "react-icons/fa";
import {
  HOME_SCHEDULE_SLOTS,
  type MachineThemeConfig,
  type SlotDetailedStatus,
} from "./machineScheduleConfig";
import { ScheduleSlotRow } from "./ScheduleSlotRow";

interface MachineAccordionCardProps {
  theme: MachineThemeConfig;
  isOpen: boolean;
  onToggle: () => void;
  stats: {
    available: number;
    occupied: number;
    blocked?: number;
  };
  getSlotStatus: (time: string) => SlotDetailedStatus;
  isBookingAllowed: boolean;
  hideReserveButtons?: boolean;
  onSlotSelect: (slotTime: string) => void;
}

export const MachineAccordionCard: React.FC<MachineAccordionCardProps> = ({
  theme,
  isOpen,
  onToggle,
  stats,
  getSlotStatus,
  isBookingAllowed,
  hideReserveButtons = false,
  onSlotSelect,
}) => {
  const blockedCount = stats.blocked ?? 0;
  const isFullMaintenance = blockedCount >= HOME_SCHEDULE_SLOTS.length;
  const hasMaintenance = blockedCount > 0;
  const pingBg = isFullMaintenance ? "bg-amber-400" : theme.headerPingBg;

  return (
    <div
      className={`rounded-xl border backdrop-blur-md shadow-2xl transition-all overflow-hidden ${
        isFullMaintenance
          ? "bg-black/65 border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.12)]"
          : isOpen
            ? theme.cardOpenBorder
            : theme.cardClosedHover
      }`}
    >
      {/* Header del Acordeón */}
      <button
        type="button"
        onClick={onToggle}
        className={`w-full p-4 flex items-center justify-between text-left gap-3 transition-colors cursor-pointer select-none ${
          isFullMaintenance
            ? "bg-amber-950/20 hover:bg-amber-950/30"
            : "bg-black/45 hover:bg-black/60"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="relative flex h-3 w-3 shrink-0">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full ${pingBg} opacity-75`}
            />
            <span
              className={`relative inline-flex rounded-full h-3 w-3 ${pingBg}`}
            />
          </span>
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
              {theme.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Resumen de cupos visible también en móvil */}
          <div className="text-right">
            <span
              className={`text-[11px] sm:text-xs font-bold ${
                isFullMaintenance ? "text-amber-400" : theme.headerStatsText
              } block`}
            >
              {stats.available} Libres
            </span>
            {hasMaintenance ? (
              <span className="text-[10px] sm:text-[11px] text-amber-400/90 font-semibold block">
                {blockedCount} Mantenimiento
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] text-zinc-400 sm:text-zinc-500 block">
                {stats.occupied} Ocupados
              </span>
            )}
          </div>

          <div
            className={`w-8 h-8 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center text-zinc-300 transition-transform duration-300 ${
              isOpen ? theme.headerChevronActive : ""
            }`}
          >
            <FaChevronDown className="text-xs" />
          </div>
        </div>
      </button>

      {/* Contenido desplegable */}
      {isOpen && (
        <div
          className={`${theme.contentBorderTop} ${
            isFullMaintenance ? "bg-amber-950/15" : "bg-black/50"
          } p-3 sm:p-4 animate-fade-in`}
        >
          {/* Lista de los 15 bloques */}
          <div className="space-y-2">
            {HOME_SCHEDULE_SLOTS.map((slotTime) => (
              <ScheduleSlotRow
                key={`${theme.id}-${slotTime}`}
                slotTime={slotTime}
                slotStatus={getSlotStatus(slotTime)}
                theme={theme}
                isBookingAllowed={isBookingAllowed}
                hideReserveButton={hideReserveButtons}
                onReserve={() => onSlotSelect(slotTime)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
