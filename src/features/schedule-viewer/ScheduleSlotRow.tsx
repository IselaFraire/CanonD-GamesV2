import React from "react";
import { FaLock, FaArrowRight } from "react-icons/fa";
import { Swords, UsersRound } from "lucide-react";
import { formatTime12, calculateEndTime24 } from "../../utils/dateUtils";
import type {
  MachineThemeConfig,
  SlotDetailedStatus,
} from "./machineScheduleConfig";

interface ScheduleSlotRowProps {
  slotTime: string;
  slotStatus: SlotDetailedStatus;
  theme: MachineThemeConfig;
  isBookingAllowed: boolean;
  hideReserveButton?: boolean;
  onReserve: () => void;
}

export const ScheduleSlotRow: React.FC<ScheduleSlotRowProps> = ({
  slotTime,
  slotStatus,
  theme,
  isBookingAllowed,
  hideReserveButton = false,
  onReserve,
}) => {
  const endTime = calculateEndTime24(slotTime, 30);
  const slotLabel12 = `${formatTime12(slotTime)} - ${formatTime12(endTime)}`;

  const isAvailable = slotStatus.status === "available";
  const isExpired = slotStatus.status === "expired";
  const isTooSoon = slotStatus.status === "too_soon";
  const isOnlineMatch = slotStatus.isOnlineMatch;
  const isBlocked = slotStatus.status === "blocked";
  const canReserve = isAvailable && isBookingAllowed;

  return (
    <div
      className={`p-2.5 sm:p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 transition-all ${
        canReserve
          ? theme.slotAvailableBg
          : isTooSoon
            ? "bg-amber-950/15 border-amber-500/20 text-zinc-400 opacity-75"
            : isExpired || isAvailable
              ? "bg-zinc-950/40 border-white/5 text-zinc-500 opacity-55"
              : isOnlineMatch
                ? "bg-neon-yellow/5 border-dashed border-neon-yellow/60 hover:border-neon-yellow/80 shadow-[0_0_12px_rgba(255,230,0,0.15)]"
                : isBlocked
                  ? "bg-red-950/20 border-red-900/30 text-zinc-500"
                  : "bg-zinc-900/60 border-zinc-700/60 text-zinc-400 hover:border-zinc-500"
      }`}
    >
      {/* Lado Izquierdo: Horario y Estado principal */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="shrink-0">
          <span
            className={`text-xs sm:text-sm font-bold block ${
              isExpired || isTooSoon || (isAvailable && !isBookingAllowed)
                ? "text-zinc-400"
                : "text-white"
            }`}
          >
            {slotLabel12}
          </span>
        </div>

        <div className="min-w-0 flex-1 truncate">
          {canReserve && !hideReserveButton && (
            <button
              type="button"
              onClick={onReserve}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded cursor-pointer ${theme.reserveButtonClass}`}
            >
              <span>Reservar</span>
              <FaArrowRight className="text-[9px]" />
            </button>
          )}

          {canReserve && hideReserveButton && (
            <span className="inline-flex items-center gap-1 text-xs text-status-available font-bold">
              Disponible
            </span>
          )}

          {isTooSoon && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300/80 font-medium">
              Requiere 4h de anticipación
            </span>
          )}

          {(isExpired || (isAvailable && !isBookingAllowed)) && (
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 font-medium">
              Finalizado
            </span>
          )}

          {isBlocked && (
            <span className="inline-flex items-center gap-1 text-xs text-red-400/80">
              <FaLock className="text-[10px]" /> Mantenimiento
            </span>
          )}
        </div>
      </div>

      {/* Lado Derecho: Badge individual */}
      <div className="flex items-center min-w-0 max-w-full text-xs font-bold gap-1.5">
        <span
          title={`${theme.title}: ${
            canReserve
              ? "Disponible"
              : isTooSoon
                ? "Requiere 4h de anticipación"
                : isExpired || isAvailable
                  ? "Finalizado"
                  : isBlocked
                    ? "Mantenimiento"
                    : `${slotStatus.sessionType || "Reservado"} - ${slotStatus.nickname}`
          }`}
          className={`inline-flex flex-wrap items-center gap-y-1 max-w-full px-2.5 py-1 rounded border transition-all ${
            canReserve
              ? theme.badgeAvailableClass
              : isTooSoon
                ? "bg-amber-950/30 border-amber-500/30 text-amber-300/80"
                : isExpired || isAvailable
                  ? "bg-zinc-900/60 border-zinc-800 text-zinc-500"
                  : isOnlineMatch
                    ? "bg-neon-yellow/20 border-neon-yellow text-neon-yellow shadow-[0_0_8px_rgba(255,230,0,0.3)]"
                    : isBlocked
                      ? "bg-red-950/40 border-red-900/60 text-red-400"
                      : "bg-zinc-800/80 border-zinc-700 text-zinc-400"
          }`}
        >
          <span>{theme.shortLabel}</span>
          {!isAvailable && !isExpired && !isBlocked && slotStatus.nickname && (
            <>
              <span className="mx-1 opacity-70">•</span>
              <span className="text-white font-semibold break-all">
                {slotStatus.nickname}
              </span>
              {slotStatus.partnerName && (
                <span className="opacity-90 ml-1.5 inline-flex items-center gap-1.5 leading-none">
                  {isOnlineMatch ? (
                    <>
                      <span>OM</span>
                      <Swords className="w-3 h-3 text-white shrink-0 inline-block" />
                      <span className="break-all">
                        {slotStatus.partnerName}
                      </span>
                    </>
                  ) : (
                    <>
                      <UsersRound className="w-3 h-3 text-neon-cyan shrink-0 inline-block" />
                      <span className="text-white break-all">
                        {slotStatus.partnerName}
                      </span>
                    </>
                  )}
                </span>
              )}
            </>
          )}
        </span>
      </div>
    </div>
  );
};
