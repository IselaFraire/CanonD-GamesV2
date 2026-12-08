import React from "react";
import { useBookingStore } from "../../store/bookingStore";

export const MachineSelector: React.FC = () => {
  const { selectedMachine, setSelectedMachine } = useBookingStore();
  const isMachine1 = selectedMachine === "machine-1";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Tarjeta Máquina 1 - Phoenix 2 (Rosa) */}
      <button
        type="button"
        onClick={() => setSelectedMachine("machine-1")}
        className={`bg-black/40 backdrop-blur-sm border rounded-lg p-4 flex items-center justify-between transition-all text-left cursor-pointer ${
          isMachine1
            ? "border-neon-pink shadow-neon-pink ring-1 ring-neon-pink bg-neon-pink/10"
            : "border-neon-pink/30 hover:border-neon-pink/60 shadow-neon-pink/20 opacity-70 hover:opacity-100"
        }`}
      >
        <div>
          <span className="text-xs font-mono font-bold text-neon-pink uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-pink inline-block animate-pulse" />
            Tarifa de Juego
          </span>
          <h4 className="text-lg font-black text-white mt-1">
            Phoenix 2{" "}
            <span className="text-sm font-semibold text-neon-pink">
              (Máquina 1)
            </span>
          </h4>
        </div>
        <div className="text-right ml-4 shrink-0">
          <span className="text-3xl font-black text-neon-pink font-mono">
            $10
          </span>
          <span className="text-xs text-slate-400 font-mono uppercase block">
            MXN x Crédito
          </span>
        </div>
      </button>

      {/* Tarjeta Máquina 2 - Phoenix (Azul / Cyan) */}
      <button
        type="button"
        onClick={() => setSelectedMachine("machine-2")}
        className={`bg-black/40 backdrop-blur-sm border rounded-lg p-4 flex items-center justify-between transition-all text-left cursor-pointer ${
          !isMachine1
            ? "border-neon-cyan shadow-neon-cyan ring-1 ring-neon-cyan bg-neon-cyan/10"
            : "border-neon-cyan/30 hover:border-neon-cyan/60 shadow-neon-cyan/20 opacity-70 hover:opacity-100"
        }`}
      >
        <div>
          <span className="text-xs font-mono font-bold text-neon-cyan uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-cyan inline-block animate-pulse" />
            Tarifa de Juego
          </span>
          <h4 className="text-lg font-black text-white mt-1">
            Phoenix 2{" "}
            <span className="text-sm font-semibold text-neon-cyan">
              (Máquina 2)
            </span>
          </h4>
        </div>
        <div className="text-right ml-4 shrink-0">
          <span className="text-3xl font-black text-neon-cyan font-mono">
            $10
          </span>
          <span className="text-xs text-slate-400 font-mono uppercase block">
            MXN x Crédito
          </span>
        </div>
      </button>
    </div>
  );
};
