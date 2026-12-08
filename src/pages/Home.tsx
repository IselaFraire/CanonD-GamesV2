import React from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, Clock } from "lucide-react";
import { MachineScheduleAccordion } from "../features/schedule-viewer";

export const Home: React.FC = () => {
  return (
    <div className="relative overflow-hidden py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center">
      {/* Badge Neon */}
      {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neon-green/30 bg-neon-green/10 text-neon-green text-xs font-semibold uppercase tracking-widest mb-6">
        <span className="w-2 h-2 rounded-full bg-neon-green animate-ping" />
        Sistema de Reservas Privado
      </div> */}

      {/* Hero Headline */}
      <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white max-w-4xl mb-6 text-center">
        Domina el ritmo en <br className="hidden sm:inline" />
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan">
          Canon-D Games
        </span>
      </h1>

      <p className="text-slate-400 max-w-2xl text-sm sm:text-base mb-8 leading-relaxed text-center">
        Dos cabinas dedicadas{" "}
        <strong className="text-white font-medium">Pump It Up Phoenix</strong>{" "}
        con sensores optimizados, barras calibradas y transmisión en vivo para
        entrenamientos personales o retos Versus.
      </p>

      {/* Llamadas a la Acción del Hero */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto mb-10">
        <Link
          to="/reservaciones"
          className="w-full sm:w-auto py-3 px-6 rounded-xl bg-neon-pink hover:bg-[#ff1464] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(255,42,119,0.45)] hover:shadow-[0_0_28px_rgba(255,42,119,0.7)] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Reservar Turno Ahora</span>
        </Link>

        <a
          href="#schedule"
          className="w-full sm:w-auto py-3 px-6 rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan font-bold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <Clock className="w-4 h-4" />
          <span>Ver Disponibilidad Hoy</span>
        </a>
      </div>

      {/* Sección 1: Consulta de Disponibilidad Diaria (Acordeón Híbrido) */}
      <div id="schedule" className="w-full">
        <MachineScheduleAccordion />
      </div>
    </div>
  );
};
