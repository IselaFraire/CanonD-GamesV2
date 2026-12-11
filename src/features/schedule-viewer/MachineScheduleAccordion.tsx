import React, { useEffect, useState } from "react";
import { useBookingStore } from "../../store/bookingStore";
import { useMachineSchedule } from "./hooks/useMachineSchedule";
import { ScheduleDaySelector } from "./ScheduleDaySelector";
import { ScheduleLegend } from "./ScheduleLegend";
import { MachineAccordionCard } from "./MachineAccordionCard";
import {
  HOME_SCHEDULE_SLOTS,
  MACHINES_CONFIG,
  type DayOption,
  type SlotDetailedStatus,
} from "./machineScheduleConfig";

// Re-exportamos para mantener compatibilidad total con cualquier importación existente
export { HOME_SCHEDULE_SLOTS };
export type { DayOption, SlotDetailedStatus };

export interface MachineScheduleAccordionProps {
  hideReserveButtons?: boolean;
  hideSectionTitle?: boolean;
}

export const MachineScheduleAccordion: React.FC<
  MachineScheduleAccordionProps
> = ({ hideReserveButtons = false, hideSectionTitle = false }) => {
  const {
    activeDate,
    daysOfWeek,
    setActiveDate,
    isBookingAllowed,
    getSlotStatus,
    machine1Stats,
    machine2Stats,
    handleSlotSelect,
  } = useMachineSchedule();

  const isInitialized = useBookingStore((state) => state.isInitialized);
  const isLoading = useBookingStore((state) => state.isLoading);
  const showInitialSkeleton = !isInitialized && isLoading;

  // En móvil/columna simple (< 1024px) ambos acordeones inician siempre cerrados;
  // en escritorio (>= 1024px, vista de 2 columnas) inician desplegados.
  const isDesktopViewport = () =>
    typeof window !== "undefined" && window.innerWidth >= 1024;

  const [openMachine1, setOpenMachine1] = useState<boolean>(isDesktopViewport);
  const [openMachine2, setOpenMachine2] = useState<boolean>(isDesktopViewport);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = (event: MediaQueryListEvent) => {
      setOpenMachine1(event.matches);
      setOpenMachine2(event.matches);
    };

    mediaQuery.addEventListener("change", handleViewportChange);
    return () => mediaQuery.removeEventListener("change", handleViewportChange);
  }, []);

  return (
    <section
      className={`w-full max-w-6xl mx-auto ${
        hideSectionTitle ? "mt-4 mb-2" : "my-8"
      }`}
    >
      {/* Encabezado de Sección */}
      {!hideSectionTitle && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Consulta de Horarios
            </h2>
          </div>
        </div>
      )}

      {/* 1. Selector de Día Compacto Superior */}
      <ScheduleDaySelector
        days={daysOfWeek}
        activeDate={activeDate}
        onSelectDate={setActiveDate}
      />

      {/* Leyenda compacta de estados */}
      <ScheduleLegend />

      {/* 2. Acordeón de Máquinas: 1 columna en móvil, 2 columnas en pantalla amplia (lg) */}
      {showInitialSkeleton ? (
        <div
          aria-busy="true"
          data-testid="schedule-skeleton"
          className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start mt-6"
        >
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3 animate-pulse"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="h-5 w-44 rounded bg-white/10" />
                <div className="h-5 w-20 rounded-full bg-white/10" />
              </div>
              {Array.from({ length: 6 }).map((_, rowIdx) => (
                <div
                  key={rowIdx}
                  className="h-10 w-full rounded-lg bg-white/5 border border-white/5"
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start mt-6">
          {/* ================= SECCIÓN MÁQUINA 1 ================= */}
          <MachineAccordionCard
            theme={MACHINES_CONFIG["machine-1"]}
            isOpen={openMachine1}
            onToggle={() => setOpenMachine1((prev) => !prev)}
            stats={machine1Stats}
            getSlotStatus={(time) => getSlotStatus("machine-1", time)}
            isBookingAllowed={isBookingAllowed}
            hideReserveButtons={hideReserveButtons}
            onSlotSelect={(slotTime) => handleSlotSelect("machine-1", slotTime)}
          />

          {/* ================= SECCIÓN MÁQUINA 2 ================= */}
          <MachineAccordionCard
            theme={MACHINES_CONFIG["machine-2"]}
            isOpen={openMachine2}
            onToggle={() => setOpenMachine2((prev) => !prev)}
            stats={machine2Stats}
            getSlotStatus={(time) => getSlotStatus("machine-2", time)}
            isBookingAllowed={isBookingAllowed}
            hideReserveButtons={hideReserveButtons}
            onSlotSelect={(slotTime) => handleSlotSelect("machine-2", slotTime)}
          />
        </div>
      )}
    </section>
  );
};
