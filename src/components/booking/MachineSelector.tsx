import React from "react";
import { Check, MapPin } from "lucide-react";
import { useBookingStore } from "../../store/bookingStore";

export const MachineSelector: React.FC = () => {
  const { selectedMachine, setSelectedMachine } = useBookingStore();
  const isM1 = selectedMachine === "machine-1";

  return (
    <section
      id="booking-step-1"
      className="p-4 sm:p-5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/10 scroll-mt-24"
    >
      <div className="flex items-center gap-2.5 mb-1">
        <span className="w-6 h-6 rounded-full bg-neon-green/20 border border-neon-green text-neon-green text-xs font-black flex items-center justify-center shrink-0">
          <Check className="w-3.5 h-3.5" />
        </span>
        <h2 className="text-base font-extrabold text-white">
          1. Elige tu cabina
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSelectedMachine("machine-1")}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            isM1
              ? "border-neon-pink bg-neon-pink/15 shadow-[0_0_18px_rgba(255,42,119,0.3)]"
              : "border-white/15 bg-black/50 hover:border-neon-pink/50 opacity-80 hover:opacity-100"
          }`}
        >
          <strong className="text-base font-black text-white block mt-1">
            Máquina 1
          </strong>
          <span className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 text-neon-pink shrink-0" />
            Cabina Derecha
          </span>
          <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] text-slate-300">
            Reserva gratis • <strong className="text-white">$10 MXN</strong> x
            crédito
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedMachine("machine-2")}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            !isM1
              ? "border-neon-cyan bg-neon-cyan/15 shadow-[0_0_18px_rgba(0,229,255,0.3)]"
              : "border-white/15 bg-black/50 hover:border-neon-cyan/50 opacity-80 hover:opacity-100"
          }`}
        >
          <strong className="text-base font-black text-white block mt-1">
            Máquina 2
          </strong>
          <span className="text-xs text-slate-200 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 text-neon-cyan shrink-0" />
            Cabina Izquierda
          </span>
          <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] text-slate-300">
            Reserva gratis • <strong className="text-white">$10 MXN</strong> x
            crédito
          </div>
        </button>
      </div>
    </section>
  );
};
