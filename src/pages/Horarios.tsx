import React from "react";
import { MachineScheduleAccordion } from "../features/schedule-viewer";

export const Horarios: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Encabezado informativo sin botón de Reservar */}
      <div className="max-w-6xl mx-auto mb-2 p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-xl space-y-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Horarios Reservados y Disponibles
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 mt-1">
            Revisa qué turnos ya están ocupados por otros jugadores y cuáles
            siguen libres en cada cabina.
          </p>
        </div>
      </div>

      {/* Tablero de horarios en modo solo consulta (sin botones Reservar) */}
      <MachineScheduleAccordion hideReserveButtons hideSectionTitle />
    </div>
  );
};
