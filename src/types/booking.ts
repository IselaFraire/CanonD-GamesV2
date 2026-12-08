export type MachineId = "machine-1" | "machine-2";

export type SessionType =
  | "Online match"
  | "Random liga"
  | "Entrenamiento"
  | "N/A";

export interface GuestContact {
  nickname: string;
  phone: string;
  email?: string;
}

export interface BookingSlot {
  id: string;
  machineId: MachineId;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (e.g. "14:00")
  durationMinutes: number;
  bookedBy: GuestContact;
  cancellationPin: string; // PIN de 4 dígitos para gestión y cancelación
  allowVersus: boolean;
  sessionType: SessionType;
  streamFacebookLive: boolean;
  versusPartner?: GuestContact;
  partnerName?: string;
  createdAt?: string;
}

export interface BlockedSlot {
  id: string;
  machineId: MachineId;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  reason: string;
  blockedBy: string; // Nickname o email del admin
  createdAt: string;
}
