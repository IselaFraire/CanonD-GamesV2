import React from "react";
import { PiuPadBackground } from "./PiuPadBackground";

export interface BackgroundCanvasProps {
  className?: string;
}

/**
 * Capa global fija para renderizar el fondo oficial Tapete PIU 5-Panel.
 */
export const BackgroundCanvas: React.FC<BackgroundCanvasProps> = ({
  className = "",
}) => {
  return (
    <div
      aria-hidden="true"
      data-testid="background-canvas"
      data-bg-id="piu-pad"
      className={`fixed inset-0 w-full min-h-screen h-[100dvh] z-0 pointer-events-none overflow-hidden select-none bg-surface-base transition-colors duration-300 ${className}`}
    >
      <PiuPadBackground />

      {/* Viñeta central sutil para preservar el contraste óptimo de tarjetas y formularios */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_0%,rgba(0,0,0,0.48)_100%)]" />
    </div>
  );
};
