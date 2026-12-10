import React from "react";
import { MachineScheduleAccordion } from "../features/schedule-viewer";

export const Horarios: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Encabezado informativo sin botón de Reservar */}
      <div className="max-w-6xl mx-auto mb-2 p-4 sm:p-5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/10 space-y-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white">
            Horarios Reservados y Disponibles
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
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
