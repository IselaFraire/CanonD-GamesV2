import React from "react";
import { Loader2 } from "lucide-react";
import { useBookingStore } from "../../store/bookingStore";
import { useBookingFormLiveStore } from "../../store/bookingFormLiveStore";
import { useUiStore } from "../../store/uiStore";
import {
  formatDateDMY,
  formatTimeSlotRange12,
  isDateWithinAllowedBookingWeek,
} from "../../utils/dateUtils";
import { BookingConfirmationModal } from "./BookingConfirmationModal";

export const BookingSummary: React.FC = () => {
  const {
    selectedMachine,
    selectedDate,
    selectedSlots,
    selectedDuration,
    lastConfirmedBooking,
    setLastConfirmedBooking,
    resetSelection,
  } = useBookingStore();

  const {
    nickname,
    phone,
    sessionType,
    allowVersus,
    partnerName,
    streamFacebookLive,
    resetLiveFields,
  } = useBookingFormLiveStore();

  const isGlobalLoading = useUiStore((s) => s.isGlobalLoading);

  const isMachine1 = selectedMachine === "machine-1";
  const accentColor = isMachine1 ? "text-[#ff2a75]" : "text-[#00e5ff]";
  const borderColor = isMachine1
    ? "border-[#ff2a75]/40"
    : "border-[#00e5ff]/40";
  const shadowGlow = isMachine1
    ? "shadow-[0_0_15px_rgba(255,42,119,0.15)]"
    : "shadow-[0_0_15px_rgba(0,229,255,0.15)]";

  const sortedSlots = [...selectedSlots].sort();
  const calculatedDuration =
    selectedSlots.length > 0 ? selectedSlots.length * 30 : selectedDuration;
  const timeRange12 =
    sortedSlots.length > 0
      ? formatTimeSlotRange12(sortedSlots[0], calculatedDuration)
      : "--:-- - --:--";

  const hasSlots = selectedSlots.length > 0;
  const isDateAllowed = selectedDate
    ? isDateWithinAllowedBookingWeek(selectedDate)
    : false;
  const canConfirm = hasSlots && isDateAllowed;

  const modalityTitle =
    sessionType === "Online match"
      ? "Rival / Oponente"
      : allowVersus
        ? "Compañero de máquina"
        : "Modalidad";

  const modalityValue =
    sessionType === "Online match"
      ? partnerName?.trim() || "Por definir"
      : allowVersus
        ? partnerName?.trim()
          ? `${partnerName} (Compartida)`
          : "Compartir máquina (Sin asignar)"
        : "Uso exclusivo (1 jugador)";

  const handleResetConfirmed = () => {
    setLastConfirmedBooking(null);
    resetSelection();
    resetLiveFields();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <div
        className={`p-5 rounded-xl bg-black/40 backdrop-blur-md border ${borderColor} ${shadowGlow} transition-all duration-300`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="bg-black/50 p-3 rounded-lg border border-white/5">
            <span className="text-sm font-bold text-white block">
              Nombre / Nickname
            </span>
            <span className="text-sm text-zinc-300 truncate block mt-1">
              {nickname?.trim() ? nickname : "Por definir"}
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-lg border border-white/5">
            <span className="text-sm font-bold text-white block">Teléfono</span>
            <span className="text-sm text-zinc-300 truncate block mt-1">
              {phone?.trim() ? phone : "Por definir"}
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-lg border border-white/5">
            <span className="text-sm font-bold text-white block">Máquina</span>
            <span className={`text-sm font-bold tracking-wide truncate block ${accentColor} mt-1`}>
              {isMachine1 ? "Phoenix 2 (Máquina 1)" : "Phoenix 2 (Máquina 2)"}
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-lg border border-white/5">
            <span className="text-sm font-bold text-white block">Fecha y Hora</span>
            <span className="text-sm font-bold text-[#ffe600] block mt-1">
              {selectedDate ? formatDateDMY(selectedDate) : "Sin fecha"} |{" "}
              {timeRange12} ({calculatedDuration / 60}h)
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-lg border border-white/5">
            <span className="text-sm font-bold text-white block">{modalityTitle}</span>
            <span
              className={`text-sm truncate block mt-1 ${
                allowVersus || sessionType === "Online match"
                  ? "text-[#00e5ff] font-bold"
                  : "text-zinc-300"
              }`}
            >
              {modalityValue}
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-lg border border-white/5">
            <span className="text-sm font-bold text-white block">Tipo de Sesión</span>
            <span className="text-sm text-zinc-300 truncate block mt-1">
              {sessionType || "Entrenamiento"}
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-lg border border-white/5 sm:col-span-2 lg:col-span-3">
            <span className="text-sm font-bold text-white block">
              Transmisión Facebook Live
            </span>
            <span
              className={`text-sm truncate block mt-1 ${
                streamFacebookLive ? "text-[#00e5ff]" : "text-zinc-300"
              }`}
            >
              {streamFacebookLive ? "Activada" : "Desactivada"}
            </span>
          </div>
        </div>

        {!lastConfirmedBooking && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full mt-5 pt-4 border-t border-white/10">
            {!isDateAllowed && selectedDate && (
              <span className="text-[11px] font-bold text-red-400">
                La fecha elegida no está habilitada. Solo puedes reservar en la
                semana en curso (Lunes a Sábado).
              </span>
            )}
            <div className="sm:ml-auto">
              <button
                form="booking-form"
                type="submit"
                disabled={!canConfirm || isGlobalLoading}
                className={`w-[160px] py-3 rounded-xl font-bold tracking-wider text-xs transition-all duration-300 flex items-center justify-center gap-2 ${
                  !canConfirm
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5"
                    : "bg-neon-green text-black shadow-[0_0_20px_rgba(57,255,20,0.4)] hover:brightness-110 active:scale-[0.99] cursor-pointer"
                }`}
              >
                {isGlobalLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-black" />
                    <span className="truncate">SINCRONIZANDO...</span>
                  </>
                ) : (
                  <span>Confirmar Turno</span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <BookingConfirmationModal
        booking={lastConfirmedBooking}
        onClose={handleResetConfirmed}
      />
    </div>
  );
};
