import React from "react";
import { MachineSelector } from "./MachineSelector";

/**
 * @deprecated Utiliza `MachineSelector` directamente.
 */
export const Pad: React.FC = () => {
  return (
    <div className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-6 relative">
      {/* Selector de Máquinas independiente */}
      <MachineSelector />
    </div>
  );
};
