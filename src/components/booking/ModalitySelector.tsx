import React from "react";
import { Swords, Trophy, User, Users, Video } from "lucide-react";
import type { SessionType } from "../../types";

export type FriendlyModalityKey = "solo" | "companion" | "online" | "league";

export interface ModalitySelectorProps {
  isMachine1: boolean;
  sessionType: SessionType;
  allowVersus: boolean;
  streamFacebookLive: boolean;
  onSelectModality: (key: FriendlyModalityKey) => void;
  onToggleStream: (checked: boolean) => void;
}

const MODALITY_ITEMS: Array<{
  key: FriendlyModalityKey;
  title: string;
  description: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "solo",
    title: "Individual (1 jugador)",
    description: "La cabina completa es para ti durante tu turno.",
    Icon: User,
  },
  {
    key: "companion",
    title: "Compartir con un acompañante",
    description: "Juega en pareja o turnándote con un amigo.",
    Icon: Users,
  },
  {
    key: "online",
    title: "Reto / Online Match",
    description: "Partida contra un rival con transmisión en vivo.",
    Icon: Swords,
  },
  {
    key: "league",
    title: "Torneo / Random Liga",
    description: "Sesión oficial de liga o práctica competitiva.",
    Icon: Trophy,
  },
];

const resolveActiveModality = (
  sessionType: SessionType,
  allowVersus: boolean,
): FriendlyModalityKey => {
  if (sessionType === "Online match") return "online";
  if (sessionType === "Random liga") return "league";
  if (allowVersus) return "companion";
  return "solo";
};

export const ModalitySelector: React.FC<ModalitySelectorProps> = ({
  isMachine1,
  sessionType,
  allowVersus,
  streamFacebookLive,
  onSelectModality,
  onToggleStream,
}) => {
  const activeKey = resolveActiveModality(sessionType, allowVersus);
  const accentBorder = isMachine1
    ? "border-neon-pink bg-neon-pink/15"
    : "border-neon-cyan bg-neon-cyan/15";
  const iconAccent = isMachine1 ? "text-neon-pink" : "text-neon-cyan";

  return (
    <div className="space-y-3.5">
      <div>
        <span className="block text-sm font-bold text-white mb-2">
          ¿Cómo vas a jugar hoy?
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {MODALITY_ITEMS.map(({ key, title, description, Icon }) => {
            const isSelected = activeKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectModality(key)}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? accentBorder
                    : "border-white/15 bg-surface-elevated/60 hover:border-white/30"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconAccent}`} />
                <div>
                  <strong className="text-xs sm:text-sm font-extrabold text-white block">
                    {title}
                  </strong>
                  <span className="text-[11px] text-zinc-300 block mt-0.5 leading-snug">
                    {description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-white/15 bg-surface-elevated/55 cursor-pointer hover:border-white/30 transition-colors">
        <div className="flex items-start gap-2.5">
          <Video className={`w-4 h-4 shrink-0 mt-0.5 ${iconAccent}`} />
          <div>
            <strong className="text-xs sm:text-sm font-bold text-white block">
              Transmitir mi juego en Facebook Live
            </strong>
          </div>
        </div>
        <input
          type="checkbox"
          checked={streamFacebookLive}
          onChange={(e) => onToggleStream(e.target.checked)}
          className="w-5 h-5 accent-neon-pink rounded cursor-pointer shrink-0"
        />
      </label>
    </div>
  );
};
