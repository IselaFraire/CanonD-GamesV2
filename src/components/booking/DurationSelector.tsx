import React from "react";
import { useBookingStore } from "../../store/bookingStore";

const DURATION_OPTIONS = [
  { label: "30 Min", value: 30, desc: "1 Bloque (30m)" },
  { label: "1 Hora", value: 60, desc: "2 Bloques (30m c/u)" },
  { label: "1.5 Horas", value: 90, desc: "3 Bloques (30m c/u)" },
  { label: "2 Horas", value: 120, desc: "4 Bloques (30m c/u)" },
];

export const DurationSelector: React.FC = () => {
  const { selectedMachine, selectedDuration, setSelectedDuration } =
    useBookingStore();

  const isMachine1 = selectedMachine === "machine-1";
  const selectedOptionClasses = isMachine1
    ? "bg-[#ff2a75]/10 border-[#ff2a75] text-[#ff2a75] shadow-[0_0_15px_rgba(255,42,119,0.35)]"
    : "bg-[#00e5ff]/10 border-[#00e5ff] text-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.35)]";

  return (
    <div className="flex flex-col">
      <h3 className="font-bold tracking-wide text-zinc-100 mb-2 flex items-center gap-2">
        <span className="w-6 h-6 rounded-full border bg-[#ffe600]/15 border-[#ffe600] text-[#ffe600] text-xs font-bold flex items-center justify-center">
          2
        </span>
        Selecciona la duración del turno
      </h3>
      <div className="w-full p-4 sm:p-5 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 shadow-2xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {DURATION_OPTIONS.map((opt) => {
            const isSelected = selectedDuration === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedDuration(opt.value)}
                className={`p-3 rounded-lg border text-center transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? selectedOptionClasses
                    : "bg-black/50 border-white/10 text-zinc-300 hover:border-white/30 hover:bg-white/5"
                }`}
              >
                <div className="text-sm font-bold">{opt.label}</div>
                <div className="text-[10px] font-bold text-zinc-400 mt-0.5">
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
