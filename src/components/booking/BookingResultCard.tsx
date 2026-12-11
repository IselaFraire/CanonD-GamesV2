import React from "react";
import {
  Calendar,
  Clock,
  Gamepad2,
  Swords,
  Trash2,
  Users,
} from "lucide-react";
import type { BookingSlot } from "../../types";
import {
  canCancelBooking,
  formatDateDMY,
  formatTimeSlotRange12,
} from "../../utils/dateUtils";

export interface BookingResultCardProps {
  booking: BookingSlot;
  isCancelling: boolean;
  onCancel: (bookingId: string) => void;
}

export const BookingResultCard: React.FC<BookingResultCardProps> = ({
  booking,
  isCancelling,
  onCancel,
}) => {
  const isM1 = booking.machineId === "machine-1";
  const isCancellable = canCancelBooking(booking.date);
  const timeRange12 = formatTimeSlotRange12(
    booking.time,
    booking.durationMinutes,
  );
  const durationLabel =
    booking.durationMinutes === 30
      ? "30 min"
      : `${booking.durationMinutes / 60}h`;

  return (
    <div
      className={`p-4 sm:p-5 rounded-xl bg-surface-base/75 backdrop-blur-md border shadow-lg space-y-3.5 ${
        isM1 ? "border-neon-pink/35" : "border-neon-cyan/35"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <span className="font-extrabold text-sm sm:text-base text-white flex items-center gap-2">
          <Gamepad2
            className={`w-4 h-4 shrink-0 ${
              isM1 ? "text-neon-pink" : "text-neon-cyan"
            }`}
          />
          <span>
            {isM1
              ? "Máquina 1 (Cabina Izquierda)"
              : "Máquina 2 (Cabina Derecha)"}
          </span>
        </span>

        <span
          className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold border ${
            isM1
              ? "border-neon-pink/40 bg-neon-pink/15 text-neon-pink"
              : "border-neon-cyan/40 bg-neon-cyan/15 text-neon-cyan"
          }`}
        >
          {booking.sessionType}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-zinc-200">
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-elevated/55 border border-white/10">
          <Calendar className="w-4 h-4 text-neon-yellow shrink-0" />
          <span>
            Fecha:{" "}
            <strong className="text-white">
              {formatDateDMY(booking.date)}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-elevated/55 border border-white/10">
          <Clock className="w-4 h-4 text-neon-cyan shrink-0" />
          <span>
            Horario:{" "}
            <strong className="text-white">
              {timeRange12} ({durationLabel})
            </strong>
          </span>
        </div>
      </div>

      {booking.partnerName && (
        <div className="flex items-center gap-2 text-xs sm:text-sm text-neon-cyan font-bold">
          {booking.sessionType === "Online match" ? (
            <>
              <Swords className="w-4 h-4 shrink-0" />
              <span>Rival: {booking.partnerName}</span>
            </>
          ) : (
            <>
              <Users className="w-4 h-4 shrink-0" />
              <span>Acompañante: {booking.partnerName}</span>
            </>
          )}
        </div>
      )}

      <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-zinc-300">
          Jugador:{" "}
          <strong className="text-white">{booking.bookedBy.nickname}</strong>
        </div>

        <button
          type="button"
          disabled={!isCancellable || isCancelling}
          onClick={() => onCancel(booking.id)}
          className={`self-end sm:self-auto py-2 px-3.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all ${
            !isCancellable
              ? "border-white/10 bg-surface-elevated/40 text-zinc-500 cursor-not-allowed"
              : "border-neon-pink/50 bg-neon-pink/15 text-neon-pink hover:bg-neon-pink-cta hover:text-white cursor-pointer disabled:opacity-50"
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>
            {isCancelling
              ? "Cancelando..."
              : isCancellable
                ? "Cancelar Turno"
                : "No cancelable el mismo día"}
          </span>
        </button>
      </div>
    </div>
  );
};
