import React from "react";
import { ArrowUp, Check, Loader2 } from "lucide-react";
import { useBookingStore } from "../../store/bookingStore";
import { useBookingFormLiveStore } from "../../store/bookingFormLiveStore";
import { useUiStore } from "../../store/uiStore";
import {
  formatDateDMY,
  formatTimeSlotRange12,
  isDateWithinAllowedBookingWeek,
} from "../../utils/dateUtils";

export type BookingStepTarget = "step-2" | "step-4" | "step-5";

export interface BookingSummaryProps {
  onGuideToStep: (target: BookingStepTarget) => void;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  onGuideToStep,
}) => {
  const {
    selectedMachine,
    selectedDate,
    selectedSlots,
    selectedDuration,
  } = useBookingStore();

  const { nickname, phone, sessionType, allowVersus, partnerName } =
    useBookingFormLiveStore();

  const isGlobalLoading = useUiStore((s) => s.isGlobalLoading);

  const isM1 = selectedMachine === "machine-1";
  const sortedSlots = [...selectedSlots].sort();
  const hasDuration = selectedDuration > 0;
  const hasSlots = sortedSlots.length > 0;
  const isDateAllowed = selectedDate
    ? isDateWithinAllowedBookingWeek(selectedDate)
    : false;

  const needsPartner = sessionType === "Online match" || allowVersus;
  const hasBasicForm =
    nickname.trim().length >= 2 &&
    /^\d{10}$/.test(phone.trim()) &&
    (!needsPartner || (partnerName?.trim().length ?? 0) >= 2);

  const effectiveDuration = hasSlots
    ? sortedSlots.length * 30
    : selectedDuration;
  const durationLabel =
    effectiveDuration <= 0
      ? "Sin duración"
      : effectiveDuration === 30
        ? "30 min"
        : `${effectiveDuration / 60}h`;

  const dateLabel = selectedDate ? formatDateDMY(selectedDate) : "Sin fecha";
  const timeRange = hasSlots
    ? formatTimeSlotRange12(sortedSlots[0], effectiveDuration)
    : "Falta elegir hora";

  const canSubmitForm =
    hasDuration && hasSlots && isDateAllowed && hasBasicForm;

  const renderActionButton = () => {
    if (!hasDuration) {
      return (
        <button
          type="button"
          onClick={() => onGuideToStep("step-2")}
          className="px-4 py-2 rounded-xl border border-neon-yellow bg-neon-yellow/15 text-neon-yellow font-extrabold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
        >
          <span>Elegir duración</span>
          <ArrowUp className="w-4 h-4" />
        </button>
      );
    }

    if (!hasSlots || !isDateAllowed) {
      return (
        <button
          type="button"
          onClick={() => onGuideToStep("step-4")}
          className="px-4 py-2 rounded-xl border border-neon-yellow bg-neon-yellow/15 text-neon-yellow font-extrabold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
        >
          <span>Elegir hora</span>
          <ArrowUp className="w-4 h-4" />
        </button>
      );
    }

    if (!canSubmitForm) {
      return (
        <button
          type="button"
          onClick={() => onGuideToStep("step-5")}
          className="px-4 py-2 rounded-xl border border-neon-yellow bg-neon-yellow/15 text-neon-yellow font-extrabold text-xs sm:text-sm whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
        >
          <span>Completar datos</span>
          <ArrowUp className="w-4 h-4" />
        </button>
      );
    }

    return (
      <button
        form="booking-form"
        type="submit"
        disabled={isGlobalLoading}
        onClick={() => onGuideToStep("step-5")}
        className="btn-theme-cta px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm whitespace-nowrap hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
      >
        {isGlobalLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Apartando...</span>
          </>
        ) : (
          <>
            <Check className="w-4 h-4" />
            <span>Confirmar Turno</span>
          </>
        )}
      </button>
    );
  };

  return (
    <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] lg:bottom-0 z-40 mt-4 -mx-4 sm:mx-0 px-4 py-3 sm:rounded-2xl bg-surface-elevated/95 backdrop-blur-xl border-t sm:border border-surface-border shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
      <div className="w-full flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <span
            className={`text-xs font-extrabold block truncate ${
              isM1 ? "text-neon-pink" : "text-neon-cyan"
            }`}
          >
            {isM1 ? "Máquina 1 (Cabina Izq.)" : "Máquina 2 (Cabina Der.)"} •{" "}
            {durationLabel}
          </span>
          <span className="text-xs sm:text-sm font-bold text-white block truncate">
            {dateLabel} • {timeRange}
          </span>
        </div>

        <div className="shrink-0">{renderActionButton()}</div>
      </div>
    </div>
  );
};
