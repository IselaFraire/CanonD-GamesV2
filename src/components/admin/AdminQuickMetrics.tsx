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
    <div className="w-full p-4 sm:p-5 bg-surface-card/90 backdrop-blur-md border border-surface-border rounded-2xl shadow-xl">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Totales */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-xl bg-surface-elevated/75 border border-white/10">
          <span className="text-2xl sm:text-3xl font-black text-white">
            {totalCount}
          </span>
          <span className="text-xs font-bold text-white uppercase mt-1">
            Reservas totales
          </span>
        </div>

        {/* Para Hoy */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-xl bg-surface-elevated/75 border border-white/10">
          <span className="text-2xl sm:text-3xl font-black text-neon-yellow">
            {todayCount}
          </span>
          <span className="text-xs font-bold text-white uppercase mt-1">
            Hoy
          </span>
        </div>

        {/* Máquina 1 */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-xl bg-surface-elevated/75 border border-neon-pink/30">
          <span className="text-2xl sm:text-3xl font-black text-neon-pink">
            {m1Count}
          </span>
          <span className="text-xs font-bold text-neon-pink uppercase mt-1">
            Reservas (Phoenix 1)
          </span>
          <span className="text-[10px] font-semibold text-zinc-300 mt-0.5">
            Máquina 1
          </span>
        </div>

        {/* Máquina 2 */}
        <div className="flex flex-col items-center justify-center p-3.5 text-center rounded-xl bg-surface-elevated/75 border border-neon-cyan/30">
          <span className="text-2xl sm:text-3xl font-black text-neon-cyan">
            {m2Count}
          </span>
          <span className="text-xs font-bold text-neon-cyan uppercase mt-1">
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
