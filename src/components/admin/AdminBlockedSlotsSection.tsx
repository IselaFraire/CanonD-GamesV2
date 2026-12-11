import React, { useState, useMemo } from "react";
import { Lock, Gamepad2, Calendar } from "lucide-react";
import {
  formatDateDMY,
  formatTime24,
  calculateEndTime24,
  formatTimeSlotRange12,
} from "../../utils/dateUtils";
import type { BlockedSlot, MachineId } from "../../types";

interface AdminBlockedSlotsSectionProps {
  blockedSlots: BlockedSlot[];
  onRemoveBlock: (blockId: string) => void;
}

const MACHINE_TABS: ReadonlyArray<{
  id: MachineId;
  label: string;
  shortLabel: string;
}> = [
  {
    id: "machine-1",
    label: "Phoenix 2 (Máquina 1)",
    shortLabel: "Máquina 1",
  },
  {
    id: "machine-2",
    label: "Phoenix 2 (Máquina 2)",
    shortLabel: "Máquina 2",
  },
];

export const AdminBlockedSlotsSection: React.FC<
  AdminBlockedSlotsSectionProps
> = ({ blockedSlots, onRemoveBlock }) => {
  const [activeMachine, setActiveMachine] = useState<MachineId>(() => {
    const hasM1 = blockedSlots.some((b) => b.machineId === "machine-1");
    const hasM2 = blockedSlots.some((b) => b.machineId === "machine-2");
    if (!hasM1 && hasM2) return "machine-2";
    return "machine-1";
  });

  const countsByMachine = useMemo(() => {
    let m1 = 0;
    let m2 = 0;
    blockedSlots.forEach((b) => {
      if (b.machineId === "machine-1") m1++;
      else if (b.machineId === "machine-2") m2++;
    });
    return {
      "machine-1": m1,
      "machine-2": m2,
    };
  }, [blockedSlots]);

  const filteredBlockedSlots = useMemo(() => {
    return blockedSlots
      .filter((b) => b.machineId === activeMachine)
      .slice()
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          formatTime24(a.time).localeCompare(formatTime24(b.time)),
      );
  }, [blockedSlots, activeMachine]);

  const isM1Active = activeMachine === "machine-1";

  return (
    <div className="bg-surface-card/90 backdrop-blur-md border border-surface-border rounded-2xl overflow-hidden shadow-xl">
      {/* Encabezado y Tabs por Máquina */}
      <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-white uppercase font-bold">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Horarios Bloqueados / Mantenimiento</span>
        </div>

        {/* Tabs personalizados con colores neón por máquina */}
        <div
          role="tablist"
          aria-label="Filtrar bloqueos por máquina"
          className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1 rounded-xl bg-surface-elevated/80 border border-white/10"
        >
          {MACHINE_TABS.map((tab) => {
            const isSelected = activeMachine === tab.id;
            const isPink = tab.id === "machine-1";
            const count = countsByMachine[tab.id];

            const activeStyles = isPink
              ? "bg-neon-pink/15 border-neon-pink text-neon-pink shadow-[0_0_14px_rgba(255,42,119,0.28)]"
              : "bg-neon-cyan/15 border-neon-cyan text-neon-cyan shadow-[0_0_14px_rgba(0,229,255,0.28)]";

            const inactiveStyles = isPink
              ? "border-transparent text-zinc-400 hover:text-neon-pink hover:bg-neon-pink/5"
              : "border-transparent text-zinc-400 hover:text-neon-cyan hover:bg-neon-cyan/5";

            const badgeStyles = isSelected
              ? isPink
                ? "bg-neon-pink text-black"
                : "bg-neon-cyan text-black"
              : "bg-white/10 text-zinc-300";

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveMachine(tab.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isSelected ? activeStyles : inactiveStyles
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none transition-colors ${badgeStyles}`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido del Tab Activo */}
      {blockedSlots.length === 0 ? (
        <div className="p-8 text-center text-zinc-500">
          <p className="text-sm">
            No hay horarios bloqueados actualmente. Todas las cabinas operan con
            normalidad.
          </p>
        </div>
      ) : filteredBlockedSlots.length === 0 ? (
        <div className="p-8 text-center text-zinc-500">
          <p className="text-sm">
            No hay horarios bloqueados para{" "}
            <strong
              className={isM1Active ? "text-neon-pink" : "text-neon-cyan"}
            >
              {isM1Active ? "Máquina 1" : "Máquina 2"}
            </strong>{" "}
            actualmente.
          </p>
        </div>
      ) : (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-1">
            {filteredBlockedSlots.map((block) => (
              <div
                key={block.id}
                className={`p-3.5 rounded-xl border text-sm space-y-2 flex flex-col justify-between transition-colors ${
                  isM1Active
                    ? "bg-neon-pink/10 border-neon-pink/35 hover:border-neon-pink/60"
                    : "bg-neon-cyan/10 border-neon-cyan/35 hover:border-neon-cyan/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                    <strong
                      className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-wide ${
                        isM1Active ? "text-neon-pink" : "text-neon-cyan"
                      }`}
                    >
                      <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                      {isM1Active ? "Máquina 1" : "Máquina 2"}
                    </strong>
                    <span className="inline-flex items-center gap-1 text-zinc-300 font-bold text-xs">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      {formatDateDMY(block.date)}
                    </span>
                  </div>
                  <p className="text-white font-bold mt-2 text-xs sm:text-sm">
                    Hora: {formatTimeSlotRange12(block.time, 30)}{" "}
                    <span className="text-zinc-400 font-normal text-xs">
                      ({formatTime24(block.time)} -{" "}
                      {calculateEndTime24(block.time, 30)})
                    </span>
                  </p>
                  <p className="font-bold text-zinc-400 text-xs mt-1">
                    Motivo:{" "}
                    <span className="text-zinc-300">{block.reason}</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-white/5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onRemoveBlock(block.id)}
                    className="py-1 px-2.5 rounded-lg bg-zinc-800 hover:bg-emerald-600 text-zinc-300 hover:text-white transition-all text-[10px] font-bold uppercase cursor-pointer"
                  >
                    Desbloquear Horario
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
