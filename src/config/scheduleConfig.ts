/**
 * Configuración centralizada de horarios y bloques de juego para Canon-D Games.
 * Horario operativo: 14:30 a 22:00 (15 bloques de 30 minutos).
 */

export const ARCADE_SCHEDULE_SLOTS: string[] = [
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
];

export const DEFAULT_START_TIME = ARCADE_SCHEDULE_SLOTS[0]; // "14:30"
export const SLOT_DURATION_MINUTES = 30;
export const MIN_BOOKING_ADVANCE_HOURS = 4;
export const MIN_BOOKING_ADVANCE_MINUTES = MIN_BOOKING_ADVANCE_HOURS * 60;
