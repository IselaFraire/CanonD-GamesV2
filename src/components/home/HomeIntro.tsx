import React from "react";
import { Clock, MapPin } from "lucide-react";
import { RulesCard } from "../../features/rules";

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "Elige cabina, día y hora",
    description:
      "Selecciona Cabina 1 o 2 y cuánto tiempo quieres jugar (de 30 min a 2 horas).",
  },
  {
    step: "2",
    title: "Anota tu nombre e inventa un PIN",
    description:
      "Solo pedimos tu nombre, WhatsApp y 4 números que tú elijas por si necesitas cancelar.",
  },
  {
    step: "3",
    title: "Llega al local y juega",
    description:
      "Tu cabina estará apartada. En el local pagas solo los créditos que juegues ($10 MXN c/u).",
  },
];

export const HomeIntro: React.FC = () => {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col items-center">
      {/* Encabezado directo y claro */}
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white max-w-3xl mb-4 text-center leading-tight">
        Aparta tu cabina <br className="sm:hidden" />
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan">
          Pump It Up Phoenix
        </span>
      </h1>

      <p className="text-slate-300 max-w-xl text-sm sm:text-base mb-7 leading-relaxed text-center">
        Sin crear cuentas ni contraseñas. Elige tu horario desde tu celular en
        menos de 1 minuto y llega directo a jugar en{" "}
        <strong className="text-white">Canon-D Games</strong>.
      </p>

      {/* Guía rápida en 3 pasos para usuarios nuevos */}
      <section className="w-full p-4 sm:p-5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/10 mb-4">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-neon-cyan mb-3.5">
          ¿Primera vez aquí? Así de fácil funciona:
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className={`flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 ${
                idx === 2 ? "sm:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <span className="w-7 h-7 rounded-full bg-neon-yellow/15 border border-neon-yellow text-neon-yellow text-xs font-black flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <div>
                <h3 className="text-sm font-bold text-white mb-0.5">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tarjetas de Ubicación y Horario claros */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div className="p-3.5 rounded-xl bg-black/65 backdrop-blur-md border border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-neon-cyan shrink-0 mt-0.5" />
            <div className="min-w-0">
              <strong className="text-xs sm:text-sm text-white block">
                Ubicación del Local
              </strong>
              <span className="text-xs text-slate-300 block leading-snug break-words">
                Lauro G. Caloca #304, Zacatecas
              </span>
            </div>
          </div>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Lauro+G.+Caloca+304,+Zacatecas,+Mexico"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-neon-cyan/10 border border-neon-cyan/40 text-neon-cyan text-xs font-bold whitespace-nowrap shrink-0 hover:bg-neon-cyan/20 transition-colors"
          >
            Ver Mapa
          </a>
        </div>

        <div className="p-3.5 rounded-xl bg-black/65 backdrop-blur-md border border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Clock className="w-4 h-4 text-neon-cyan shrink-0 mt-0.5" />
            <div>
              <strong className="text-xs sm:text-sm text-white block">
                Horario de Atención
              </strong>
              <span className="text-xs text-slate-300 block">
                Lunes a Sábado • 2:30 PM a 10:00 PM
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reglamento integrado en Inicio para no estorbar al momento de Reservar */}
      <RulesCard />
    </div>
  );
};
