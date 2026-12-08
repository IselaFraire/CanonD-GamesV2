import React from "react";

interface AdminQuickMetricsProps {
  totalCount: number;
  todayCount: number;
  m1Count: number;
  m2Count: number;
}

export const AdminQuickMetrics: React.FC<AdminQuickMetricsProps> = ({
  totalCount,
  todayCount,
  m1Count,
  m2Count,
}) => {
  return (
    <div className="w-full p-4 bg-black/40 backdrop-blur-sm border border-white/20 rounded-lg shadow-xl">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Totales */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-lg bg-black/60 border border-white/10">
          <span className="text-2xl sm:text-3xl font-black text-white">
            {totalCount}
          </span>
          <span className="text-xs font-bold text-white uppercase mt-1">
            Reservas totales
          </span>
        </div>

        {/* Para Hoy */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-lg bg-black/60 border border-white/10">
          <span className="text-2xl sm:text-3xl font-black text-neon-yellow">
            {todayCount}
          </span>
          <span className="text-xs font-bold text-white uppercase mt-1">
            Hoy
          </span>
        </div>

        {/* Máquina 1 */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-lg bg-black/60 border border-[#ff2a75]/25">
          <span className="text-2xl sm:text-3xl font-black text-[#ff2a75]">
            {m1Count}
          </span>
          <span className="text-xs font-bold text-[#ff2a75] uppercase mt-1">
            Reservas (Phoenix 1)
          </span>
          <span className="text-[10px] font-semibold text-zinc-300 mt-0.5">
            Máquina 1
          </span>
        </div>

        {/* Máquina 2 */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-lg bg-black/60 border border-[#00e5ff]/25">
          <span className="text-2xl sm:text-3xl font-black text-[#00e5ff]">
            {m2Count}
          </span>
          <span className="text-xs font-bold text-[#00e5ff] uppercase mt-1">
            Reservas (Phoenix 2)
          </span>
          <span className="text-[10px] font-semibold text-zinc-300 mt-0.5">
            Máquina 2
          </span>
        </div>
      </div>
    </div>
  );
};
