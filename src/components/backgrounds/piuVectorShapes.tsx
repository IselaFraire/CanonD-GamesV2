import React from "react";

export type PiuPanelKind = "ul" | "ur" | "center" | "dl" | "dr";

export interface PiuArrowGlyphProps {
  kind: PiuPanelKind;
  x: number;
  y: number;
  size?: number;
  color: string;
  fillOpacity?: number;
  className?: string;
  style?: React.CSSProperties;
}

const ROTATION_BY_KIND: Record<Exclude<PiuPanelKind, "center">, number> = {
  ul: 0,
  ur: 90,
  dr: 180,
  dl: -90,
};

/**
 * Glifo vectorial simétrico de panel Pump It Up (flechas diagonales y centro octagonal).
 */
export const PiuArrowGlyph: React.FC<PiuArrowGlyphProps> = ({
  kind,
  x,
  y,
  size = 40,
  color,
  fillOpacity = 0.18,
  className = "",
  style,
}) => {
  const scale = size / 40;

  if (kind === "center") {
    return (
      <g
        transform={`translate(${x}, ${y}) scale(${scale})`}
        style={style}
        className={className}
      >
        {/* Halo vectorial estático (evita filter: drop-shadow animado en GPU móvil) */}
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="7"
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeOpacity="0.22"
        />
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="6"
          fill={color}
          fillOpacity={fillOpacity * 0.5}
          stroke={color}
          strokeWidth="1.6"
        />
        <polygon
          points="13,7 27,7 33,13 33,27 27,33 13,33 7,27 7,13"
          fill={color}
          fillOpacity={fillOpacity}
          stroke={color}
          strokeWidth="2"
        />
        <polygon
          points="16,13 24,13 27,16 27,24 24,27 16,27 13,24 13,16"
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          strokeOpacity="0.8"
        />
      </g>
    );
  }

  const rotation = ROTATION_BY_KIND[kind];

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      style={style}
      className={className}
    >
      {/* Halo vectorial estático (evita filter: drop-shadow animado en GPU móvil) */}
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="7"
        fill="none"
        stroke={color}
        strokeWidth="3.5"
        strokeOpacity="0.2"
      />
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="6"
        fill={color}
        fillOpacity={fillOpacity * 0.4}
        stroke={color}
        strokeWidth="1.4"
        strokeOpacity="0.65"
      />
      <g transform={`rotate(${rotation} 20 20)`}>
        <path
          d="M 8 8 L 28 8 L 28 15 L 20 15 L 32 27 L 27 32 L 15 20 L 15 28 L 8 28 Z"
          fill={color}
          fillOpacity={fillOpacity}
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
};
