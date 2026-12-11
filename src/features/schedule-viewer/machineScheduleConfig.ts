import type {
  MachineId,
  BookingSlot,
  BlockedSlot,
  SessionType,
} from "../../types";
import { ARCADE_SCHEDULE_SLOTS } from "../../config/scheduleConfig";

// Re-exportamos para compatibilidad con componentes existentes
export const HOME_SCHEDULE_SLOTS: string[] = ARCADE_SCHEDULE_SLOTS;

export interface DayOption {
  dateISO: string;
  dayLabel: string;
  dayNumber: number;
  isToday: boolean;
  isPast: boolean;
}

export interface SlotDetailedStatus {
  status:
    | "available"
    | "occupied"
    | "versus"
    | "blocked"
    | "expired"
    | "too_soon";
  booking: BookingSlot | null;
  blocked: BlockedSlot | null;
  nickname?: string;
  sessionType?: SessionType;
  partnerName?: string;
  isOnlineMatch: boolean;
}

export interface MachineThemeConfig {
  id: MachineId;
  title: string;
  shortLabel: string;
  cardOpenBorder: string;
  cardClosedHover: string;
  headerPingBg: string;
  headerStatsText: string;
  headerChevronActive: string;
  contentBorderTop: string;
  slotAvailableBg: string;
  reserveButtonClass: string;
  badgeAvailableClass: string;
}

export const MACHINES_CONFIG: Record<MachineId, MachineThemeConfig> = {
  "machine-1": {
    id: "machine-1",
    title: "Phoenix 2 (Máquina 1)",
    shortLabel: "M1",
    cardOpenBorder:
      "bg-surface-card/90 border-neon-pink/45 shadow-[0_0_22px_rgba(255,42,119,0.16)]",
    cardClosedHover:
      "bg-surface-card/75 border-surface-border hover:border-neon-pink/35",
    headerPingBg: "bg-neon-pink",
    headerStatsText: "text-neon-pink",
    headerChevronActive: "rotate-180 text-neon-pink border-neon-pink/40",
    contentBorderTop: "border-t border-neon-pink/20",
    slotAvailableBg:
      "bg-neon-pink/5 border-neon-pink/30 hover:border-neon-pink hover:bg-neon-pink/10 shadow-[0_0_10px_rgba(255,42,119,0.1)]",
    reserveButtonClass:
      "bg-neon-pink-cta text-white hover:bg-neon-pink text-xs font-bold uppercase transition-all shadow-[0_0_12px_rgba(255,42,119,0.4)]",
    badgeAvailableClass:
      "bg-neon-pink/20 border-neon-pink text-neon-pink shadow-[0_0_8px_rgba(255,42,119,0.4)]",
  },
  "machine-2": {
    id: "machine-2",
    title: "Phoenix 2 (Máquina 2)",
    shortLabel: "M2",
    cardOpenBorder:
      "bg-surface-card/90 border-neon-cyan/45 shadow-[0_0_22px_rgba(0,229,255,0.16)]",
    cardClosedHover:
      "bg-surface-card/75 border-surface-border hover:border-neon-cyan/35",
    headerPingBg: "bg-neon-cyan",
    headerStatsText: "text-neon-cyan",
    headerChevronActive: "rotate-180 text-neon-cyan border-neon-cyan/40",
    contentBorderTop: "border-t border-neon-cyan/20",
    slotAvailableBg:
      "bg-neon-cyan/5 border-neon-cyan/30 hover:border-neon-cyan hover:bg-neon-cyan/10 shadow-[0_0_10px_rgba(0,229,255,0.1)]",
    reserveButtonClass:
      "bg-neon-cyan text-black hover:bg-neon-cyan/90 text-xs font-bold uppercase transition-all shadow-[0_0_10px_rgba(0,229,255,0.35)]",
    badgeAvailableClass:
      "bg-neon-cyan/20 border-neon-cyan text-neon-cyan shadow-[0_0_8px_rgba(0,229,255,0.4)]",
  },
};
