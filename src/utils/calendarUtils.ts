import type { BookingSlot } from "../types";
import {
  calculateEndTime24,
  formatDateDMY,
  formatTime24,
  formatTimeSlotRange12,
} from "./dateUtils";

export function getMachineLabel(machineId: BookingSlot["machineId"]): string {
  return machineId === "machine-1"
    ? "Phoenix 2 (Máquina 1)"
    : "Phoenix 2 (Máquina 2)";
}

export function buildBookingClipboardText(booking: BookingSlot): string {
  const machineLabel = getMachineLabel(booking.machineId);
  const dateDMY = formatDateDMY(booking.date);
  const timeRange = formatTimeSlotRange12(booking.time, booking.durationMinutes);

  return [
    "🎮 Comprobante de Turno — Canon-D Games",
    `• Máquina: ${machineLabel}`,
    `• Fecha: ${dateDMY}`,
    `• Horario: ${timeRange}`,
    `• Modalidad: ${booking.sessionType}`,
    `• Jugador: ${booking.bookedBy.nickname}`,
    `• Teléfono: ${booking.bookedBy.phone}`,
    `• PIN de gestión/cancelación: ${booking.cancellationPin}`,
  ].join("\n");
}

export function buildGoogleCalendarUrl(booking: BookingSlot): string {
  const machineLabel = getMachineLabel(booking.machineId);
  const cleanDate = booking.date.replace(/-/g, "");
  const start24 = formatTime24(booking.time).replace(":", "");
  const end24 = calculateEndTime24(booking.time, booking.durationMinutes).replace(
    ":",
    "",
  );

  const datesParam = `${cleanDate}T${start24}00/${cleanDate}T${end24}00`;
  const title = `Turno Pump It Up — ${machineLabel} | Canon-D Games`;
  const details = [
    `Jugador: ${booking.bookedBy.nickname}`,
    `Máquina: ${machineLabel}`,
    `Fecha: ${formatDateDMY(booking.date)}`,
    `Horario: ${formatTimeSlotRange12(booking.time, booking.durationMinutes)}`,
    `Modalidad: ${booking.sessionType}`,
    booking.partnerName ? `Compañero/Rival: ${booking.partnerName}` : "",
    "Recuerda conservar tu Teléfono y PIN de 4 dígitos para gestionar o cancelar tu reserva.",
  ]
    .filter(Boolean)
    .join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: datesParam,
    details,
    location: "Canon-D Games",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
