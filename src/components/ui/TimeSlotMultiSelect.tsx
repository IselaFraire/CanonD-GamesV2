import React, { useMemo } from "react";
import { Check, Lock, CheckCheck, RotateCcw } from "lucide-react";
import { formatTimeSlotRange12 } from "../../utils/dateUtils";
import { ARCADE_SCHEDULE_SLOTS } from "../../config/scheduleConfig";

// 15 bloques de 30 minutos de 14:30 (2:30 PM) a 22:00 (10:00 PM)
export const ARCADE_SLOTS: string[] = ARCADE_SCHEDULE_SLOTS;

export interface TimeSlotOption {
  time24: string; // ej. "14:00"
  label12: string; // ej. "2:00 PM - 2:30 PM"
  label24: string; // ej. "14:00 - 14:30"
}

export interface TimeSlotMultiSelectProps {
  label?: string;
  labelClassName?: string;
  selectedSlots: string[];
  onChange: (slots: string[]) => void;
  blockedSlots?: string[]; // Horarios ya bloqueados para deshabilitarlos
  error?: string;
}

export const TimeSlotMultiSelect: React.FC<TimeSlotMultiSelectProps> = ({
  label = "Horarios a bloquear",
  labelClassName = "block text-zinc-400 mb-1 font-medium text-xs",
  selectedSlots,
  onChange,
  blockedSlots = [],
  error,
}) => {
  // Mapeo enriquecido de los slots
  const slotOptions: TimeSlotOption[] = useMemo(() => {
    return ARCADE_SLOTS.map((slot) => {
      const [h, m] = slot.split(":").map(Number);
      const endTotal = h * 60 + m + 30;
      const endH = Math.floor(endTotal / 60);
      const endM = endTotal % 60;
      const endTime24 = `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;

      return {
        time24: slot,
        label12: formatTimeSlotRange12(slot, 30),
        label24: `${slot} - ${endTime24}`,
      };
    });
  }, []);

  const blockedSet = useMemo(() => new Set(blockedSlots), [blockedSlots]);

  const toggleSlot = (time: string) => {
    if (blockedSet.has(time)) return;

    if (selectedSlots.includes(time)) {
      onChange(selectedSlots.filter((t) => t !== time));
    } else {
      // Mantener orden cronológico
      const next = [...selectedSlots, time].sort((a, b) => {
        return a.localeCompare(b);
      });
      onChange(next);
    }
  };

  const handleSelectAll = () => {
    const available = ARCADE_SLOTS.filter((t) => !blockedSet.has(t));
    if (isAllSelected) {
      onChange([]);
    } else {
      onChange(available);
    }
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const availableCount = ARCADE_SLOTS.filter((t) => !blockedSet.has(t)).length;
  const isAllSelected =
    availableCount > 0 &&
    ARCADE_SLOTS.filter((t) => !blockedSet.has(t)).every((t) =>
      selectedSlots.includes(t),
    );

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between">
          <label className={labelClassName}>{label}</label>
          <span className="text-[10px] text-zinc-500 font-bold">
            {selectedSlots.length} seleccionado
            {selectedSlots.length === 1 ? "" : "s"}
          </span>
        </div>
      )}

      {error && <span className="block text-[11px] text-red-400">{error}</span>}

      {/* Selector de horarios visible y directo (sin dropdown para confirmar en un solo click) */}
      <div className="p-3 rounded-xl bg-surface-elevated/70 border border-amber-500/40 space-y-2.5">
        {/* Barra de Acciones Rápidas */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-white/10 text-[11px]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleSelectAll}
              className={`px-2 py-1 rounded border font-bold transition-all flex items-center gap-1 cursor-pointer ${
                isAllSelected
                  ? "bg-amber-500 text-black border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]"
                  : "bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 border-white/10 hover:border-amber-500/40 hover:text-amber-300"
              }`}
            >
              <CheckCheck className="w-3 h-3" />
              Todos ({availableCount})
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-white/10 transition-all flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Limpiar
            </button>
          </div>
        </div>

        {/* Grid de 16 bloques de 12 horas (2:00 PM - 10:00 PM) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
          {slotOptions.map((opt) => {
            const isSelected = selectedSlots.includes(opt.time24);
            const isBlocked = blockedSet.has(opt.time24);

            return (
              <button
                type="button"
                key={opt.time24}
                disabled={isBlocked}
                onClick={() => toggleSlot(opt.time24)}
                className={`w-full p-2 rounded-lg border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                  isBlocked
                    ? "bg-amber-950/20 border-amber-900/40 opacity-50 cursor-not-allowed"
                    : isSelected
                      ? "bg-amber-500/20 border-amber-500 text-white shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                      : "bg-surface-base/75 border-white/10 hover:border-amber-500/40 hover:bg-white/5 text-zinc-300"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center shrink-0 text-xs transition-colors ${
                      isBlocked
                        ? "bg-zinc-800 text-zinc-500"
                        : isSelected
                          ? "bg-amber-500 text-black font-black"
                          : "border border-white/25 bg-black/40"
                    }`}
                  >
                    {isBlocked ? (
                      <Lock className="w-2.5 h-2.5 text-amber-500" />
                    ) : isSelected ? (
                      <Check className="w-3 h-3 stroke-[3]" />
                    ) : null}
                  </span>

                  <div className="min-w-0">
                    <span
                      className={`block text-xs font-bold leading-tight ${
                        isBlocked
                          ? "text-zinc-500 line-through"
                          : isSelected
                            ? "text-amber-300"
                            : "text-zinc-200"
                      }`}
                    >
                      {opt.label12}
                    </span>
                    <span className="block text-[10px] text-zinc-500 leading-tight">
                      {opt.label24}
                    </span>
                  </div>
                </div>

                {isBlocked && (
                  <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 shrink-0">
                    Bloqueado
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
