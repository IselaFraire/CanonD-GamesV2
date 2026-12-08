import React from "react";
import { useUiStore } from "../../store/uiStore";
import { useAuthStore } from "../../features/auth";

export interface LoadingOverlayProps {
  /** Mensaje opcional para sobreescribir el del store si se usa localmente */
  message?: string;
  /** Subtítulo o texto explicativo secundario */
  submessage?: string;
  /** Forzar visibilidad explícita si se usa como componente aislado */
  isVisible?: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message,
  submessage = "Sincronizando estado con cabinas Phoenix 2...",
  isVisible,
}) => {
  const { isGlobalLoading, loadingMessage } = useUiStore();
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  const active =
    isVisible !== undefined ? isVisible : isGlobalLoading || isAuthLoading;
  const currentMessage = message || loadingMessage || "PROCESANDO...";

  if (!active) return null;

  return (
    <div
      role="alert"
      aria-busy="true"
      aria-live="assertive"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-fade-in"
      style={{ touchAction: "none" }}
    >
      {/* Contenedor Glassmorphic Cyberpunk */}
      <div className="relative max-w-sm w-full mx-auto p-8 rounded-2xl bg-black/90 border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col items-center text-center space-y-6">
        {/* Glow de acento superior */}
        <div className="absolute -top-px left-8 right-8 h-0.5 bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan" />

        {/* Spinner Dual Neón: Rosa neón (#ff2a75) y Cian eléctrico (#00e5ff) */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          {/* Anillo exterior - Rosa neón (Máquina 1) */}
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#ff2a75] border-r-[#ff2a75] shadow-[0_0_25px_rgba(255,42,119,0.5)] animate-spin" />

          {/* Anillo interior - Azul cian eléctrico (Máquina 2) girando en sentido inverso */}
          <div className="absolute inset-2.5 rounded-full border-4 border-transparent border-b-[#00e5ff] border-l-[#00e5ff] shadow-[0_0_25px_rgba(0,229,255,0.5)] animate-spin [animation-direction:reverse] [animation-duration:1.2s]" />

          {/* Núcleo central con pulso neón */}
          <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-neon-pink to-neon-cyan flex items-center justify-center shadow-[0_0_15px_rgba(255,230,0,0.8)] animate-pulse">
            <div className="w-2.5 h-2.5 rounded-full bg-neon-yellow" />
          </div>
        </div>

        {/* Textos de Estado Cyberpunk */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono tracking-widest uppercase text-neon-yellow shadow-[0_0_10px_rgba(255,230,0,0.2)]">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-yellow animate-ping" />
            <span>SISTEMA EN PROCESO</span>
          </div>

          <h3 className="text-base sm:text-lg font-black font-mono tracking-wider uppercase text-white bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-white to-neon-cyan drop-shadow-[0_0_12px_rgba(255,42,119,0.5)]">
            {currentMessage}
          </h3>

          <p className="text-xs font-mono text-slate-400 max-w-xs mx-auto">
            {submessage}
          </p>
        </div>

        {/* Barra de escaneo / progreso Cyberpunk */}
        <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden border border-white/10">
          <div className="h-full w-1/3 bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan rounded-full animate-indeterminate-bar" />
        </div>
      </div>
    </div>
  );
};
