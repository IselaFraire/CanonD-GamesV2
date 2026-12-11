import React, { useState } from "react";
import { AlertTriangle, Check } from "lucide-react";
import { formatTimeSlotRange12 } from "../../utils/dateUtils";
import { useSlotHelpers } from "./useSlotHelpers";

export interface TimeSlotGridProps {
  isHighlighted?: boolean;
  onSlotPicked?: () => void;
}

export const TimeSlotGrid: React.FC<TimeSlotGridProps> = ({
  isHighlighted = false,
  onSlotPicked,
}) => {
  const {
    slots,
    selectedMachine,
    selectedDuration,
    selectedSlots,
    setSelectedSlots,
    requiredSlotsCount,
    isDateAllowed,
    isDayScheduleClosed,
    isDayAdvanceWindowClosed,
    showInitialSkeleton,
    getBaseStatus,
    checkDurationFit,
  } = useSlotHelpers();

  const [fitWarning, setFitWarning] = useState<string | null>(null);

  const isM1 = selectedMachine === "machine-1";
  const hasSelected = selectedSlots.length > 0;
  const durationLabel =
    selectedDuration <= 0
      ? "tu turno"
      : selectedDuration === 30
        ? "30 min"
        : `${selectedDuration / 60}h`;

  const selectedClasses = isM1
    ? "border-neon-pink bg-neon-pink/15 text-white shadow-[0_0_14px_rgba(255,42,119,0.35)]"
    : "border-neon-cyan bg-neon-cyan/15 text-white shadow-[0_0_14px_rgba(0,229,255,0.35)]";

  return (
    <section
      id="booking-step-4"
      className={`p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border shadow-xl transition-all scroll-mt-24 ${
        isHighlighted
          ? "border-neon-yellow shadow-[0_0_22px_rgba(255,230,0,0.3)]"
          : "border-surface-border"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-7 h-7 rounded-full border text-xs font-black flex items-center justify-center shrink-0 ${
              hasSelected
                ? "bg-neon-green/20 border-neon-green text-neon-green"
                : "bg-neon-yellow/15 border-neon-yellow text-neon-yellow"
            }`}
          >
            {hasSelected ? <Check className="w-4 h-4" /> : "4"}
          </span>
          <h2 className="text-lg sm:text-xl font-black text-white">
            4. ¿A qué hora empiezas?
          </h2>
        </div>
        <span
          className={`text-xs font-extrabold ${
            isM1 ? "text-neon-pink" : "text-neon-cyan"
          }`}
        >
          {isM1 ? "Máquina 1 (Izq.)" : "Máquina 2 (Der.)"}
        </span>
      </div>

      <p className="text-xs sm:text-sm text-zinc-300 mb-3.5">
        {selectedDuration <= 0
          ? "Primero elige cuánto tiempo quieres jugar en el Paso 2."
          : ""}
      </p>

      {isDayScheduleClosed && (
        <div className="p-3 mb-3 rounded-xl border border-zinc-600/40 bg-zinc-900/80 text-xs text-zinc-200 font-bold">
          El horario de hoy ya concluyó (cierre 10:00 PM). Elige otro día en el
          Paso 3.
        </div>
      )}

      {isDayAdvanceWindowClosed && (
        <div className="p-3 mb-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-100 font-bold leading-relaxed">
          Las reservaciones requieren al menos 4 horas de anticipación, por lo
          que ya no quedan horarios disponibles para apartar hoy. Elige otro día
          en el Paso 3.
        </div>
      )}

      {fitWarning && (
        <div className="p-3 mb-3 rounded-xl border border-amber-500/45 bg-amber-500/10 text-xs text-amber-100 leading-relaxed flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{fitWarning}</span>
        </div>
      )}

      {showInitialSkeleton ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 animate-pulse">
          {slots.map((t) => (
            <div
              key={t}
              className="h-[58px] rounded-xl border border-white/10 bg-white/5"
            />
          ))}
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 ${
            !isDateAllowed ? "opacity-40 pointer-events-none" : ""
          }`}
        >
          {slots.map((time, idx) => {
            const baseStatus = getBaseStatus(time);
            const isSelected = selectedSlots.includes(time);
            const label12 = formatTimeSlotRange12(time, 30);

            if (baseStatus !== "available") {
              const isTooSoon = baseStatus === "too_soon";
              const statusText =
                baseStatus === "blocked"
                  ? "Mantenimiento"
                  : baseStatus === "occupied"
                    ? "Ocupado"
                    : isTooSoon
                      ? "Requiere 4h antes"
                      : "Finalizado";
              return (
                <div
                  key={time}
                  className={`min-h-[58px] p-2.5 rounded-xl border bg-zinc-950/75 flex flex-col justify-between select-none cursor-not-allowed ${
                    isTooSoon
                      ? "border-amber-500/25 opacity-70"
                      : "border-white/10 opacity-55"
                  }`}
                >
                  <span className="text-xs font-bold text-zinc-400">
                    {label12}
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      isTooSoon ? "text-amber-300/80" : "text-zinc-500"
                    }`}
                  >
                    {statusText}
                  </span>
                </div>
              );
            }

            const fit = checkDurationFit(idx);
            if (!isSelected && !fit.fits) {
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => {
                    if (fit.reason === "no_duration") {
                      setFitWarning(
                        "Primero selecciona cuánto tiempo quieres jugar en el Paso 2 (arriba).",
                      );
                    } else if (fit.reason === "closing") {
                      setFitWarning(
                        `En el bloque ${label12} ya no alcanzan ${durationLabel} antes del cierre (10:00 PM). Elige una hora más temprana o reduce la duración en el Paso 2.`,
                      );
                    } else {
                      setFitWarning(
                        `En ${label12} no alcanzan ${durationLabel} seguidas porque el turno de las ${fit.conflictTime12} no está libre. Prueba otra hora o reduce la duración en el Paso 2.`,
                      );
                    }
                  }}
                  className="min-h-[58px] p-2.5 rounded-xl border border-dashed border-amber-500/35 bg-amber-500/[0.05] text-left flex flex-col justify-between cursor-pointer hover:border-amber-400/60 transition-colors"
                >
                  <span className="text-xs font-bold text-zinc-200">
                    {label12}
                  </span>
                  <span className="text-[11px] font-bold text-amber-300">
                    {selectedDuration <= 0
                      ? "Elige duración (Paso 2)"
                      : `No caben ${durationLabel}`}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={time}
                type="button"
                onClick={() => {
                  setFitWarning(null);
                  if (isSelected) {
                    setSelectedSlots([]);
                    return;
                  }
                  const picked = slots.slice(idx, idx + requiredSlotsCount);
                  setSelectedSlots(picked);
                  onSlotPicked?.();
                }}
                className={`min-h-[58px] p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? selectedClasses
                    : "border-white/15 bg-surface-elevated/60 text-white hover:border-white/35"
                }`}
              >
                <span className="text-xs sm:text-[13px] font-extrabold">
                  {label12}
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    isSelected ? "text-white" : "text-status-available"
                  }`}
                >
                  {isSelected ? "✓ Seleccionado" : "Disponible"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
