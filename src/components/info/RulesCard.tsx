import React from "react";
import { ShieldCheck } from "lucide-react";
import { useRulesStore } from "../../store/rulesStore";

export const RulesCard: React.FC = () => {
  const { rules } = useRulesStore();

  return (
    <section className="w-full p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-xl mt-2">
      <div className="flex items-center gap-2.5 mb-3.5 pb-3 border-b border-white/10">
        <ShieldCheck className="w-5 h-5 text-neon-pink shrink-0" />
        <div>
          <h2 className="text-base sm:text-lg font-black text-white">
            Reglas básicas del local
          </h2>
          <p className="text-xs text-zinc-300">
            Léelas una sola vez antes de acudir a tu turno
          </p>
        </div>
      </div>

      {rules.length === 0 ? (
        <p className="text-xs text-zinc-400 py-2">
          No hay reglas adicionales registradas por el momento.
        </p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {rules.map((rule, index) => (
            <li
              key={rule.id}
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-surface-elevated/60 border border-white/10 text-xs sm:text-sm text-zinc-200 leading-relaxed"
            >
              <span className="w-5 h-5 rounded-full bg-neon-pink/15 border border-neon-pink/50 text-neon-pink text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span>{rule.description}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
