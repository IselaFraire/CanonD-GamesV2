import React from "react";
import { Check } from "lucide-react";
import { useBookingStore } from "../../store/bookingStore";

const BOOKING_DURATIONS = [
  { value: 30, label: "30 min", helper: "Visita rápida" },
  { value: 60, label: "1 Hora", helper: "Recomendado" },
  { value: 90, label: "1.5 Horas", helper: "Sesión larga" },
  { value: 120, label: "2 Horas", helper: "Entrenamiento completo" },
];

export interface DurationSelectorProps {
  isHighlighted?: boolean;
}

export const DurationSelector: React.FC<DurationSelectorProps> = ({
  isHighlighted = false,
}) => {
  const { selectedMachine, selectedDuration, setSelectedDuration } =
    useBookingStore();

  const isM1 = selectedMachine === "machine-1";
  const hasDuration = selectedDuration > 0;
  const activeClasses = isM1
    ? "border-neon-pink bg-neon-pink/15 text-white shadow-[0_0_16px_rgba(255,42,119,0.3)]"
    : "border-neon-cyan bg-neon-cyan/15 text-white shadow-[0_0_16px_rgba(0,229,255,0.3)]";

  return (
    <section
      id="booking-step-2"
      className={`p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border shadow-xl transition-all scroll-mt-24 ${
        isHighlighted
          ? "border-neon-yellow shadow-[0_0_22px_rgba(255,230,0,0.3)]"
          : "border-surface-border"
      }`}
    >
      <div className="flex items-center gap-2.5 mb-2.5">
        <span
          className={`w-7 h-7 rounded-full border text-xs font-black flex items-center justify-center shrink-0 ${
            hasDuration
              ? "bg-neon-green/20 border-neon-green text-neon-green"
              : "bg-neon-yellow/15 border-neon-yellow text-neon-yellow"
          }`}
        >
          {hasDuration ? <Check className="w-4 h-4" /> : "2"}
        </span>
        <h2 className="text-lg sm:text-xl font-black text-white">
          2. ¿Cuánto tiempo quieres jugar?
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {BOOKING_DURATIONS.map((opt) => {
          const isSelected = selectedDuration === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSelectedDuration(opt.value)}
              className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                isSelected
                  ? activeClasses
                  : "border-white/15 bg-surface-elevated/60 text-zinc-200 hover:border-white/35"
              }`}
            >
              <strong className="text-sm sm:text-base font-extrabold block">
                {opt.label}
              </strong>
              <span className="text-[11px] text-zinc-300 block mt-0.5">
                {opt.helper}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
