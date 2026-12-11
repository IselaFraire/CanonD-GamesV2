import React from "react";
import { Ban, X } from "lucide-react";
import { CustomSelect } from "../ui/CustomSelect";
import { DatePickerCustom } from "../ui/DatePickerCustom";
import { TimeSlotMultiSelect } from "../ui/TimeSlotMultiSelect";
import { formatDateToISO } from "../../utils/dateUtils";
import type { MachineId } from "../../types";

interface AdminBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  blockMachine: MachineId;
  onBlockMachineChange: (machine: MachineId) => void;
  blockDate: string;
  onBlockDateChange: (date: string) => void;
  blockTimes: string[];
  onBlockTimesChange: (times: string[]) => void;
  blockReason: string;
  onBlockReasonChange: (reason: string) => void;
  machineBlockedSlotsOnDate: string[];
  onSubmit: (e: React.FormEvent) => void;
}

export const AdminBlockModal: React.FC<AdminBlockModalProps> = ({
  isOpen,
  onClose,
  blockMachine,
  onBlockMachineChange,
  blockDate,
  onBlockDateChange,
  blockTimes,
  onBlockTimesChange,
  blockReason,
  onBlockReasonChange,
  machineBlockedSlotsOnDate,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overscroll-none">
      <div className="relative w-full max-w-lg p-6 rounded-2xl bg-surface-card/95 border border-amber-500/40 text-zinc-100 shadow-[0_0_30px_rgba(245,158,11,0.2)] max-h-[92vh] overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <h3 className="text-sm font-bold uppercase text-amber-300 flex items-center gap-2">
            <Ban className="w-4 h-4" />
            Bloquear Horario de Máquina
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div className="relative z-20 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <CustomSelect<MachineId>
                label="Máquina a bloquear"
                labelClassName="block text-zinc-400 mb-1 font-bold"
                value={blockMachine}
                onChange={onBlockMachineChange}
                colorScheme="amber"
                buttonClassName="py-2.5 px-3 bg-surface-elevated/80 border-white/15 hover:border-white/30"
                options={[
                  {
                    value: "machine-1",
                    label: "Phoenix 2 (Máquina 1)",
                    dotColor: "bg-neon-pink",
                  },
                  {
                    value: "machine-2",
                    label: "Phoenix 2 (Máquina 2)",
                    dotColor: "bg-neon-cyan",
                  },
                ]}
              />
            </div>

            <div>
              <DatePickerCustom
                label="Fecha"
                labelClassName="block text-zinc-400 mb-1 font-bold"
                value={blockDate}
                onChange={(val) =>
                  onBlockDateChange(val || formatDateToISO(new Date()))
                }
                colorScheme="amber"
                align="right"
                placeholder="dd/mm/aaaa"
                buttonClassName="py-2.5 px-3 bg-surface-elevated/80 border-white/15 hover:border-white/30"
              />
            </div>
          </div>

          {/* Selector de Múltiples Horarios */}
          <TimeSlotMultiSelect
            label="Horarios a bloquear (formato 12 hrs)"
            labelClassName="block text-zinc-400 mb-1 font-bold text-xs"
            selectedSlots={blockTimes}
            onChange={onBlockTimesChange}
            blockedSlots={machineBlockedSlotsOnDate}
          />

          <div>
            <label className="block text-zinc-400 mb-1 font-bold">
              Motivo / Razón
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Mantenimiento de sensores, calibración..."
              value={blockReason}
              onChange={(e) => onBlockReasonChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-surface-elevated/80 border border-white/15 text-zinc-200 outline-none hover:border-white/30 focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-3 rounded-lg border border-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={blockTimes.length === 0}
              className={`py-2 px-4 rounded-lg font-bold uppercase transition-all flex items-center gap-1.5 ${
                blockTimes.length === 0
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                  : "bg-amber-500 hover:bg-amber-400 text-black cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.3)] active:scale-95"
              }`}
            >
              Confirmar Bloqueo{" "}
              {blockTimes.length > 0 && `(${blockTimes.length})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
