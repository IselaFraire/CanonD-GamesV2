import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { CalendarPlus, CheckCircle2, Copy, X } from "lucide-react";
import type { BookingSlot } from "../../types";
import { useUiStore } from "../../store/uiStore";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { formatDateDMY, formatTimeSlotRange12 } from "../../utils/dateUtils";
import {
  buildBookingClipboardText,
  buildGoogleCalendarUrl,
  getMachineLabel,
} from "../../utils/calendarUtils";

export interface BookingConfirmationModalProps {
  booking: BookingSlot | null;
  onClose: () => void;
}

export const BookingConfirmationModal: React.FC<
  BookingConfirmationModalProps
> = ({ booking, onClose }) => {
  const addToast = useUiStore((state) => state.addToast);
  const isOpen = Boolean(booking);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!booking) return null;

  const isMachine1 = booking.machineId === "machine-1";
  const themeColor = isMachine1
    ? "var(--color-neon-pink)"
    : "var(--color-neon-cyan)";
  const machineLabel = getMachineLabel(booking.machineId);
  const formattedDate = formatDateDMY(booking.date);
  const timeRange = formatTimeSlotRange12(booking.time, booking.durationMinutes);
  const calendarUrl = buildGoogleCalendarUrl(booking);

  const handleCopyDetails = async () => {
    try {
      await navigator.clipboard.writeText(buildBookingClipboardText(booking));
      addToast("success", "Datos del turno y PIN copiados al portapapeles.");
    } catch {
      addToast("error", "No se pudo copiar automáticamente al portapapeles.");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overscroll-none">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-confirmed-title"
        className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto overscroll-contain p-6 sm:p-7 rounded-2xl bg-surface-card/95 border text-zinc-100 shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-x-hidden space-y-5"
        style={{
          borderColor: themeColor,
          boxShadow: `0 0 35px color-mix(in srgb, ${themeColor} 22%, transparent)`,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar modal"
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors cursor-pointer p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl pointer-events-none opacity-40"
          style={{ backgroundColor: themeColor }}
        />

        <div className="text-center">
          <div
            className="w-14 h-14 mx-auto mb-3 rounded-full flex items-center justify-center border bg-surface-elevated/60"
            style={{ borderColor: themeColor, color: themeColor }}
          >
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 id="booking-confirmed-title" className="text-2xl font-black">
            ¡Reservación realizada!
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            SISTEMA PUMP IT UP // CANON-D GAMES
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-surface-elevated/75 border border-white/10">
            <span className="text-zinc-400 block">Máquina</span>
            <strong className="text-sm font-bold mt-0.5 block" style={{ color: themeColor }}>
              {machineLabel}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-surface-elevated/75 border border-white/10">
            <span className="text-zinc-400 block">Fecha</span>
            <strong className="text-sm font-bold text-neon-yellow mt-0.5 block">
              {formattedDate}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-surface-elevated/75 border border-white/10">
            <span className="text-zinc-400 block">Horario</span>
            <strong className="text-sm font-bold text-white mt-0.5 block">
              {timeRange}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-surface-elevated/75 border border-white/10">
            <span className="text-zinc-400 block">Modalidad / Jugador</span>
            <strong className="text-sm font-bold text-zinc-100 mt-0.5 block truncate">
              {booking.sessionType} · {booking.bookedBy.nickname}
            </strong>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/[0.03] border border-neon-yellow/30 text-center">
          <p className="text-xs sm:text-sm text-white leading-relaxed">
            Guarda tu{" "}
            <span className="text-neon-yellow font-bold">
              Teléfono ({booking.bookedBy.phone})
            </span>{" "}
            y{" "}
            <span className="text-neon-yellow font-bold">
              PIN ({booking.cancellationPin})
            </span>{" "}
            para consultar o cancelar este turno desde el botón de gestión.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopyDetails}
            className="py-2.5 px-4 rounded-xl bg-neon-yellow hover:bg-neon-yellow/90 text-black font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
          >
            <Copy className="w-4 h-4" />
            <span>Copiar datos y PIN</span>
          </button>
          <a
            href={calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-4 rounded-xl border border-neon-cyan/50 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Agendar en Google Calendar</span>
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
};
