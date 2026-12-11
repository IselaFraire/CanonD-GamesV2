import React from "react";
import { PiuArrowGlyph, type PiuPanelKind } from "./piuVectorShapes";

export interface PiuPadBackgroundProps {
  className?: string;
}

interface PadCellConfig {
  col: number;
  row: number;
  kind?: PiuPanelKind;
  color?: string;
  delay?: string;
}

const PAD_CELLS: readonly PadCellConfig[] = [
  { col: 0, row: 0, kind: "ul", color: "var(--color-neon-pink)", delay: "0.35s" },
  { col: 1, row: 0 },
  { col: 2, row: 0, kind: "ur", color: "var(--color-neon-pink)", delay: "1.1s" },
  { col: 0, row: 1 },
  { col: 1, row: 1, kind: "center", color: "var(--color-neon-yellow)", delay: "0.75s" },
  { col: 2, row: 1 },
  { col: 0, row: 2, kind: "dl", color: "var(--color-neon-cyan)", delay: "0s" },
  { col: 1, row: 2 },
  { col: 2, row: 2, kind: "dr", color: "var(--color-neon-cyan)", delay: "1.55s" },
];

const DancePadSvg: React.FC<{ accentBorder: string }> = ({ accentBorder }) => (
  <svg viewBox="0 0 230 230" className="w-full h-full overflow-visible">
    <rect
      x="6"
      y="6"
      width="218"
      height="218"
      rx="18"
      fill="#05050b"
      fillOpacity="0.65"
      stroke={accentBorder}
      strokeWidth="2"
      strokeOpacity="0.55"
    />
    {/* Onda expansiva desde el panel central */}
    <circle
      cx="115"
      cy="115"
      r="42"
      fill="none"
      stroke="var(--color-neon-yellow)"
      strokeWidth="1.5"
      className="animate-center-ripple"
    />
    {PAD_CELLS.map((cell) => {
      const x = 19 + cell.col * 66;
      const y = 19 + cell.row * 66;
      if (!cell.kind || !cell.color) {
        return (
          <rect
            key={`${cell.col}-${cell.row}`}
            x={x + 2}
            y={y + 2}
            width="56"
            height="56"
            rx="8"
            fill="#0d0d16"
            fillOpacity="0.55"
            stroke="#ffffff"
            strokeOpacity="0.08"
            strokeWidth="1.2"
          />
        );
      }
      return (
        <PiuArrowGlyph
          key={`${cell.col}-${cell.row}`}
          kind={cell.kind}
          x={x}
          y={y}
          size={60}
          color={cell.color}
          fillOpacity={0.26}
          className="animate-piu-step"
          style={{ animationDelay: cell.delay }}
        />
      );
    })}
  </svg>
);

/**
 * Fondo vectorial Pump It Up 5-Panel (Cabina 1 Rosa vs Cabina 2 Cyan) optimizado para producción.
 */
export const PiuPadBackground: React.FC<PiuPadBackgroundProps> = ({
  className = "",
}) => {
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Resplandores ambientales de cabina vía radial-gradient nativo (0% costo de blur en GPU) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 8% 10%, color-mix(in srgb, var(--color-neon-pink) 20%, transparent) 0%, transparent 52%), radial-gradient(circle at 92% 90%, color-mix(in srgb, var(--color-neon-cyan) 20%, transparent) 0%, transparent 52%)",
        }}
      />

      {/* Malla hexagonal metálica sutil de plataforma */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.14]">
        <defs>
          <pattern
            id="piu-hex-pattern"
            width="56"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M28 0 L56 16 L56 48 L28 64 L0 48 L0 16 Z M28 64 L28 96"
              fill="none"
              stroke="#a1a1aa"
              strokeWidth="0.8"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#piu-hex-pattern)" />
      </svg>

      {/* Tapete Cabina 1 (Izquierda - Acento Cabina 1) */}
      <div className="absolute left-[-40px] sm:left-8 top-1/4 w-64 h-64 sm:w-80 sm:h-80 opacity-45 sm:opacity-55 animate-pad-float">
        <DancePadSvg accentBorder="var(--color-neon-pink)" />
      </div>

      {/* Tapete Cabina 2 (Derecha - Acento Cabina 2) */}
      <div className="absolute right-[-40px] sm:right-8 bottom-12 sm:top-1/3 w-64 h-64 sm:w-80 sm:h-80 opacity-45 sm:opacity-55 animate-pad-float-mirror">
        <DancePadSvg accentBorder="var(--color-neon-cyan)" />
      </div>
    </div>
  );
};
