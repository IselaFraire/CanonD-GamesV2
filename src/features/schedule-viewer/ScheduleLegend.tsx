import React from "react";

export const ScheduleLegend: React.FC = () => {
  return (
    <div className="flex flex-wrap justify-center items-center gap-4 text-xs font-medium text-white bg-black/40 border-t border-white/10 px-3 py-2 rounded-lg sm:self-center">
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-neon-yellow shadow-[0_0_6px_rgba(255,230,0,0.6)]" />
        <span>Online match</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-zinc-500" />
        <span>Reservado</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
        <span className="text-amber-200/90">Mín. 4h antes</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-white/20" />
        <span className="text-zinc-400">Finalizado</span>
      </div>
    </div>
  );
};
