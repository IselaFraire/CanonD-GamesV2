import React, { useEffect } from "react";
import { useBookingStore } from "../../store/bookingStore";
import { useCurrentTime } from "../../hooks/useCurrentTime";
import {
  isDateWithinAllowedBookingWeek,
  isTimeSlotPast,
  formatTimeSlotRange12,
  formatTime24,
} from "../../utils/dateUtils";
import {
  ARCADE_SCHEDULE_SLOTS,
  SLOT_DURATION_MINUTES,
} from "../../config/scheduleConfig";

// 15 bloques de 30 minutos de 14:30 a 22:00
const GENERATED_SLOTS: string[] = ARCADE_SCHEDULE_SLOTS;

export const TimeSlotGrid: React.FC = () => {
  const now = useCurrentTime();
  const {
    selectedMachine,
    selectedDate,
    selectedDuration,
    selectedSlots,
    setSelectedSlots,
    bookings,
    blockedSlots,
    isInitialized,
    isLoading,
  } = useBookingStore();
  const showInitialSkeleton = !isInitialized && isLoading;

  // 60 min = 2 slots, 90 min = 3 slots, 120 min = 4 slots
  const requiredSlotsCount = Math.floor(selectedDuration / 30);

  // Filtrar reservas que coincidan con la máquina y fecha activa
  const currentMachineBookings = bookings.filter(
    (b) => b.machineId === selectedMachine && b.date === selectedDate,
  );

  // Filtrar bloqueos de mantenimiento de la máquina y fecha activa
  const currentMachineBlockedSlots = (blockedSlots || []).filter(
    (b) => b.machineId === selectedMachine && b.date === selectedDate,
  );

  const isCurrentDateAllowed = selectedDate
    ? isDateWithinAllowedBookingWeek(selectedDate, now)
    : false;

  const isDayScheduleClosed =
    isCurrentDateAllowed &&
    Boolean(selectedDate) &&
    GENERATED_SLOTS.every((time) =>
      isTimeSlotPast(selectedDate, time, SLOT_DURATION_MINUTES, now),
    );

  // Si algún bloque previamente seleccionado expira mientras la vista está abierta, limpiar selección
  useEffect(() => {
    if (
      selectedSlots.length > 0 &&
      selectedSlots.some((slot) =>
        isTimeSlotPast(selectedDate, slot, SLOT_DURATION_MINUTES, now),
      )
    ) {
      setSelectedSlots([]);
    }
  }, [selectedSlots, selectedDate, now, setSelectedSlots]);

  const getSlotStatus = (time: string) => {
    // 1. Revisar si el horario está bloqueado administrativamente
    const isBlocked = currentMachineBlockedSlots.some((b) => {
      const normalizedBlockTime = formatTime24(b.time);
      const startIdx = GENERATED_SLOTS.indexOf(normalizedBlockTime);
      if (startIdx === -1) {
        const [bh, bm] = normalizedBlockTime.split(":").map(Number);
        if (isNaN(bh) || isNaN(bm)) return false;
        const bStartMin = bh * 60 + bm;
        const bEndMin = bStartMin + (b.durationMinutes || 30);
        const [th, tm] = time.split(":").map(Number);
        const slotStartMin = th * 60 + tm;
        return slotStartMin >= bStartMin && slotStartMin < bEndMin;
      }
      const slotsCount = Math.max(
        1,
        Math.floor((b.durationMinutes || 30) / 30),
      );
      const coveredSlots = GENERATED_SLOTS.slice(
        startIdx,
        startIdx + slotsCount,
      );
      return coveredSlots.includes(time);
    });
    if (isBlocked) {
      return { status: "blocked" as const };
    }

    // 2. Busca si este bloque específico está contenido en alguna reserva
    const isOccupied = currentMachineBookings.some((b) => {
      // Calcula los slots ocupados por la duración de la reserva
      const bookedStartIndex = GENERATED_SLOTS.indexOf(b.time);
      if (bookedStartIndex === -1) {
        return b.time === time;
      }
      const slotsCount = Math.max(
        1,
        Math.floor((b.durationMinutes || 60) / 30),
      );
      const bookedSlots = GENERATED_SLOTS.slice(
        bookedStartIndex,
        bookedStartIndex + slotsCount,
      );
      return bookedSlots.includes(time);
    });

    if (isOccupied) {
      return { status: "occupied" as const };
    }

    // 3. Revisar si el bloque horario ya terminó (ej. después de las 10:00 PM)
    if (isTimeSlotPast(selectedDate, time, SLOT_DURATION_MINUTES, now)) {
      return { status: "expired" as const };
    }

    return { status: "available" as const };
  };

  const handleSelectSlot = (startIndex: number) => {
    if (!isCurrentDateAllowed || requiredSlotsCount <= 0) return;

    const candidateSlots = GENERATED_SLOTS.slice(
      startIndex,
      startIndex + requiredSlotsCount,
    );

    // No permitir selección si no caben todos los bloques solicitados antes de las 22:00
    if (candidateSlots.length < requiredSlotsCount) return;

    // Verificar si algún bloque consecutivo está ocupado, bloqueado o ya venció
    const hasCollision = candidateSlots.some((time) => {
      const { status } = getSlotStatus(time);
      return status !== "available";
    });

    if (!hasCollision) {
      setSelectedSlots(candidateSlots);
    }
  };

  const isMachine1 = selectedMachine === "machine-1";
  const neonColor = isMachine1 ? "text-[#ff2a75]" : "text-[#00e5ff]";
  const selectedSlotClasses = isMachine1
    ? "bg-[#ff2a75]/15 border-[#ff2a75] text-[#ff2a75] shadow-[0_0_12px_rgba(255,42,119,0.35)]"
    : "bg-[#00e5ff]/15 border-[#00e5ff] text-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.35)]";
  const legendIndicatorClass = isMachine1 ? "bg-[#ff2a75]" : "bg-[#00e5ff]";

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold tracking-wide text-zinc-100 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full border bg-[#ffe600]/15 border-[#ffe600] text-[#ffe600] text-xs font-bold flex items-center justify-center">
            4
          </span>
          Selecciona el horario
        </h3>

        <span className={`text-xs font-bold ${neonColor}`}>
          {isMachine1 ? "Phoenix 2 (Máquina 1)" : "Phoenix 2 (Máquina 2)"}
        </span>
      </div>

      <div className="w-full p-4 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 shadow-2xl flex flex-col gap-3">
        {!isCurrentDateAllowed && (
          <div className="p-3 rounded-lg border border-red-500/30 bg-red-950/30 text-center text-xs text-red-300 font-bold">
            ⛔ Horarios inhabilitados: Las reservaciones solo se permiten de lunes a sábado dentro de la semana en curso. Los domingos y semanas siguientes no admiten reservas.
          </div>
        )}

        {isDayScheduleClosed && (
          <div className="p-3 rounded-lg border border-zinc-600/40 bg-zinc-900/80 text-center text-xs text-zinc-300 font-bold">
            ⏰ El horario de reservaciones por hoy ha finalizado (cierre 10:00 PM). Selecciona otro día disponible de la semana.
          </div>
        )}

        {showInitialSkeleton ? (
          <div
            aria-busy="true"
            data-testid="timeslot-skeleton"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 animate-pulse"
          >
            {GENERATED_SLOTS.map((time) => (
              <div
                key={time}
                className="h-[58px] p-2.5 rounded-lg border border-white/10 bg-white/5 flex flex-col justify-between"
              >
                <div className="h-3 w-24 rounded bg-white/10" />
                <div className="h-2.5 w-14 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 sm:grid-cols-4 gap-2.5 ${
              !isCurrentDateAllowed ? "opacity-40 pointer-events-none" : ""
            }`}
          >
            {GENERATED_SLOTS.map((time, idx) => {
              const { status } = getSlotStatus(time);
              const isSelected = selectedSlots.includes(time);
              const timeLabel = formatTimeSlotRange12(time, 30);

              if (status === "blocked") {
                return (
                  <div
                    key={time}
                    className="p-2.5 rounded-lg border border-amber-500/30 bg-amber-950/30 opacity-85 flex flex-col justify-between cursor-not-allowed select-none"
                  >
                    <span className="text-xs text-amber-400 font-bold">
                      {timeLabel}
                    </span>
                    <span className="text-[10px] font-bold text-amber-300/80 truncate mt-1">
                      Mantenimiento
                    </span>
                  </div>
                );
              }

              if (status === "occupied") {
                return (
                  <div
                    key={time}
                    className="p-2.5 rounded-lg border border-white/10 bg-zinc-950/85 opacity-65 flex flex-col justify-between cursor-not-allowed select-none"
                  >
                    <span className="text-xs text-zinc-400 font-bold">
                      {timeLabel}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 mt-1">
                      Ocupado
                    </span>
                  </div>
                );
              }

              if (status === "expired") {
                return (
                  <div
                    key={time}
                    title="Este bloque horario ya concluyó"
                    className="p-2.5 rounded-lg border border-white/5 bg-zinc-950/65 opacity-50 flex flex-col justify-between cursor-not-allowed select-none"
                  >
                    <span className="text-xs text-zinc-500 font-bold">
                      {timeLabel}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-500 mt-1">
                      Finalizado
                    </span>
                  </div>
                );
              }

              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => handleSelectSlot(idx)}
                  className={`p-2.5 rounded-lg border text-xs flex flex-col items-start justify-between transition-all duration-150 text-left cursor-pointer ${
                    isSelected
                      ? selectedSlotClasses
                      : "bg-black/50 border-white/10 text-zinc-300 hover:border-white/30 hover:bg-white/5"
                  }`}
                >
                  <span
                    className={`font-bold ${isSelected ? (isMachine1 ? "text-[#ff2a75]" : "text-[#00e5ff]") : ""}`}
                  >
                    {timeLabel}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-400 mt-1">
                    {" "}
                    {isSelected ? "Seleccionado" : "Disponible"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Leyenda explicativa de estados */}
        <div className="flex flex-wrap gap-4 pt-3 text-[10px] font-bold text-white border-t border-white/10">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm border border-white/20 bg-black/50" />
            <span>Disponible</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-sm ${legendIndicatorClass}`} />
            <span>Seleccionado ({selectedDuration} min)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-zinc-800 border border-white/10" />
            <span>Ocupado</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-950/40 border border-amber-500/50" />
            <span>Mantenimiento</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-zinc-950 border border-white/10 opacity-50" />
            <span className="text-zinc-400">Finalizado</span>
          </div>
        </div>
      </div>
    </div>
  );
};
