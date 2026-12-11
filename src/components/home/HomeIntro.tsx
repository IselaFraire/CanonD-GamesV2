import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, Clock, MapPin } from "lucide-react";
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
      {/* Encabezado Hero con escala tipográfica protagonista */}
      <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white max-w-4xl mb-4 text-center leading-[1.08]">
        Aparta tu cabina <br className="sm:hidden" />
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan">
          Pump It Up Phoenix 2
        </span>
      </h1>

      <p className="text-zinc-200 max-w-2xl text-base sm:text-lg mb-7 leading-relaxed text-center">
        Sin crear cuentas ni contraseñas. Elige tu horario desde tu celular en
        menos de 1 minuto y llega directo a jugar en{" "}
        <strong className="text-white font-extrabold">Canon-D Games</strong>.
      </p>

      {/* Punto focal: CTAs Primario y Secundario */}
      <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mb-9">
        <Link
          to="/reservaciones"
          className="btn-theme-cta px-7 py-3.5 rounded-xl font-black text-base sm:text-lg tracking-wide flex items-center justify-center gap-2.5 hover:brightness-110 active:scale-[0.98] transition-all"
        >
          <span>Apartar Cabina Ahora</span>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </Link>

        <Link
          to="/horarios"
          className="px-6 py-3.5 rounded-xl bg-surface-elevated/90 hover:bg-surface-elevated border border-surface-border hover:border-neon-cyan/50 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all shadow-lg"
        >
          <CalendarClock className="w-4 h-4 text-neon-cyan shrink-0" />
          <span>Ver Horarios de Hoy</span>
        </Link>
      </div>

      {/* Guía rápida en 3 pasos con elevación de superficie */}
      <section className="w-full p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-xl mb-4">
        <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-neon-cyan mb-4">
          ¿Primera vez aquí? Así de fácil funciona:
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className={`flex items-start gap-3.5 p-4 rounded-xl bg-surface-elevated/75 border border-white/10 ${
                idx === 2 ? "sm:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <span className="w-8 h-8 rounded-full bg-neon-yellow/15 border border-neon-yellow text-neon-yellow text-sm font-black flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <div>
                <h3 className="text-base font-extrabold text-white mb-1">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tarjetas de Ubicación y Horario claros */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3">
        <div className="p-4 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <MapPin className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
            <div className="min-w-0">
              <strong className="text-sm sm:text-base font-extrabold text-white block">
                Ubicación del Local
              </strong>
              <span className="text-xs sm:text-sm text-zinc-300 block leading-snug break-words mt-0.5">
                Lauro G. Caloca #304, Zacatecas
              </span>
            </div>
          </div>
          <a
            href="https://www.google.com/maps/place/Canon-D+Games/@22.7617159,-102.5782971,17z/data=!3m1!4b1!4m6!3m5!1s0x86824f003ef86d23:0xae8bf5089f989d22!8m2!3d22.761711!4d-102.5757222!16s%2Fg%2F11ycwdmt50?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-neon-cyan/15 border border-neon-cyan/45 text-neon-cyan text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 hover:bg-neon-cyan/25 transition-colors"
          >
            Ver Mapa
          </a>
        </div>

        <div className="p-4 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-lg flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <Clock className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
            <div>
              <strong className="text-sm sm:text-base font-extrabold text-white block">
                Horario de Atención
              </strong>
              <span className="text-xs sm:text-sm text-zinc-300 block mt-0.5">
                Lunes a Sábado • 2:30 PM a 10:00 PM
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Reglamento integrado en Inicio */}
      <RulesCard />
    </div>
  );
};
