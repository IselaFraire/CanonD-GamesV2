/**
 * Formatea una fecha en formato YYYY-MM-DD o ISO a dd/mm/aaaa
 * @param dateStr Cadena de fecha (ej. "2026-11-09" o ISO)
 * @returns Cadena con formato "dd/mm/aaaa"
 */
export function formatDateDMY(dateStr: string | null | undefined): string {
  if (!dateStr) return "";

  // Si ya viene en formato dd/mm/aaaa, retornar directamente
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    return dateStr;
  }

  // Si viene en formato YYYY-MM-DD (con o sin timestamp)
  const cleanDate = dateStr.includes("T") ? dateStr.split("T")[0] : dateStr;
  const parts = cleanDate.split("-");

  if (parts.length === 3) {
    const [year, month, day] = parts;
    if (year.length === 4 && month && day) {
      return `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
    }
  }

  // Fallback usando Date nativo
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, "0");
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  return dateStr;
}

/**
 * Convierte una fecha en formato dd/mm/aaaa a formato YYYY-MM-DD
 * @param dmyStr Cadena en formato "dd/mm/aaaa" o "d/m/aaaa"
 * @returns Cadena con formato "YYYY-MM-DD" o cadena vacía si es inválida
 */
export function parseDMYToISO(dmyStr: string | null | undefined): string {
  if (!dmyStr) return "";
  const trimmed = dmyStr.trim();
  // Si ya es YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parts = trimmed.split(/[/.-]/);
  if (parts.length === 3) {
    const [day, month, year] = parts;
    if (year.length === 4 && month && day) {
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
  }
  return "";
}

/**
 * Convierte una hora a formato de 24 horas (HH:mm)
 * Soporta entradas como "2:00 PM", "02:30 pm", "14:00", "2:00", etc.
 * @param timeStr Cadena de hora
 * @returns Cadena de hora en formato 24h "HH:mm"
 */
export function formatTime24(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  const trimmed = timeStr.trim();

  // Si tiene formato con am/pm o a.m./p.m.
  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*([ap]\.?m\.?)$/i);
  if (ampmMatch) {
    let hour = parseInt(ampmMatch[1], 10);
    const minute = ampmMatch[2];
    const isPM = ampmMatch[3].toLowerCase().startsWith("p");

    if (isPM && hour < 12) hour += 12;
    if (!isPM && hour === 12) hour = 0;

    return `${String(hour).padStart(2, "0")}:${minute}`;
  }

  // Si ya es HH:mm (ej. "14:00" o "9:30")
  const simpleMatch = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (simpleMatch) {
    const hour = String(parseInt(simpleMatch[1], 10)).padStart(2, "0");
    const minute = simpleMatch[2];
    return `${hour}:${minute}`;
  }

  return trimmed;
}

/**
 * Calcula la hora de finalización en formato 24h (HH:mm)
 * @param startTime Hora de inicio (ej. "14:00")
 * @param durationMinutes Minutos de duración (ej. 30, 60, 90, 120)
 * @returns Hora de fin en formato 24h "HH:mm"
 */
export function calculateEndTime24(startTime: string, durationMinutes: number): string {
  const time24 = formatTime24(startTime);
  const [hStr, mStr] = time24.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);

  if (isNaN(h) || isNaN(m)) return time24;

  const totalMin = h * 60 + m + durationMinutes;
  const endHour = Math.floor(totalMin / 60) % 24;
  const endMin = totalMin % 60;

  return `${String(endHour).padStart(2, "0")}:${String(endMin).padStart(2, "0")}`;
}

/**
 * Convierte una hora en formato 24h (HH:mm) o cadena con AM/PM a formato 12h (h:mm A)
 * Ej. "14:00" -> "2:00 PM", "14:30" -> "2:30 PM", "22:00" -> "10:00 PM"
 * @param timeStr Cadena de hora
 * @returns Cadena con formato 12h sin ceros iniciales en la hora
 */
export function formatTime12(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  const time24 = formatTime24(timeStr);
  const [hStr, mStr] = time24.split(":");
  let hour = parseInt(hStr, 10);
  const minute = mStr || "00";

  if (isNaN(hour)) return timeStr;

  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  if (hour === 0) hour = 12;

  return `${hour}:${minute} ${period}`;
}

/**
 * Formatea un intervalo de horario en formato 12h
 * Ej. "14:00", 30 -> "2:00 PM - 2:30 PM"
 * @param startTime Hora de inicio en formato 24h (ej. "14:00")
 * @param durationMinutes Minutos del intervalo (por defecto 30)
 * @returns Rango en formato 12h (ej. "2:00 PM - 2:30 PM")
 */
export function formatTimeSlotRange12(
  startTime: string,
  durationMinutes: number = 30,
): string {
  const endTime = calculateEndTime24(startTime, durationMinutes);
  return `${formatTime12(startTime)} - ${formatTime12(endTime)}`;
}

/**
 * Retorna las fechas de inicio (lunes) y fin (domingo) de la semana a la que pertenece una fecha de referencia.
 * @param referenceDate Fecha de referencia (por defecto la fecha actual local)
 * @returns { startOfWeek: Date, endOfWeek: Date }
 */
export function getCurrentWeekRange(referenceDate: Date = new Date()): {
  startOfWeek: Date;
  endOfWeek: Date;
} {
  const current = new Date(referenceDate);
  current.setHours(0, 0, 0, 0);

  // En JavaScript getDay(): 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
  // Para que la semana comience en Lunes:
  // Si es Domingo (0), restamos 6 días para llegar al lunes.
  // Si es Lunes (1), restamos 0 días.
  // Si es Martes (2), restamos 1 día, etc.
  const day = current.getDay();
  const diffToMonday = (day + 6) % 7;

  const startOfWeek = new Date(current);
  startOfWeek.setDate(current.getDate() - diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  return { startOfWeek, endOfWeek };
}

/**
 * Convierte un objeto Date a formato ISO YYYY-MM-DD usando la fecha local
 */
export function formatDateToISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Valida si una fecha dada (Date o YYYY-MM-DD) está dentro de la semana actual permitida para reservaciones
 * y no es domingo ni fecha pasada.
 */
export function isDateWithinAllowedBookingWeek(
  dateInput: Date | string,
  referenceDate: Date = new Date(),
): boolean {
  const date =
    typeof dateInput === "string"
      ? (() => {
          const [y, m, d] = dateInput.split("-").map(Number);
          return new Date(y, m - 1, d);
        })()
      : new Date(dateInput);

  date.setHours(0, 0, 0, 0);

  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  // Domingos inhabilitados por regla general
  if (date.getDay() === 0) {
    return false;
  }

  // Días pasados inhabilitados
  if (date < today) {
    return false;
  }

  const { startOfWeek, endOfWeek } = getCurrentWeekRange(referenceDate);
  const start = new Date(startOfWeek);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endOfWeek);
  end.setHours(23, 59, 59, 999);

  return date >= start && date <= end;
}

/**
 * Obtiene la fecha por defecto para seleccionar al iniciar la app:
 * El primer día disponible (Lunes a Sábado, no pasado) dentro de la semana actual.
 */
export function getDefaultBookingDate(referenceDate: Date = new Date()): string {
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  const { startOfWeek, endOfWeek } = getCurrentWeekRange(referenceDate);

  // Iterar de lunes a sábado de la semana actual
  const cursor = new Date(startOfWeek);
  while (cursor <= endOfWeek) {
    // Si no es domingo (0) y es >= hoy
    if (cursor.getDay() !== 0 && cursor >= today) {
      return formatDateToISO(cursor);
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  // Fallback a hoy o inicio de semana
  return formatDateToISO(today);
}

/**
 * Determina si una reserva puede ser cancelada según la regla de negocio:
 * El límite para cancelar es hasta un día antes.
 * Si la reserva es para hoy mismo o ya pasó, no se puede cancelar (retorna false).
 * @param bookingDateStr Fecha de la reserva en formato YYYY-MM-DD
 * @param referenceDate Fecha de referencia (por defecto hoy)
 * @returns boolean
 */
export function canCancelBooking(
  bookingDateStr: string | null | undefined,
  referenceDate: Date = new Date(),
): boolean {
  if (!bookingDateStr) return false;

  const [by, bm, bd] = bookingDateStr.split("-").map(Number);
  if (!by || !bm || !bd) return false;

  const bookingDate = new Date(by, bm - 1, bd);
  bookingDate.setHours(0, 0, 0, 0);

  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  // Solo se puede cancelar si la fecha de la reserva es estrictamente posterior a hoy (es decir, de mañana en adelante)
  return bookingDate > today;
}

/**
 * Valida si una fecha (Date o YYYY-MM-DD) pertenece a la semana actual (Lunes a Domingo),
 * sin importar si ya pasó o si es futuro dentro de esa semana.
 */
export function isDateInCurrentWeek(
  dateInput: Date | string,
  referenceDate: Date = new Date(),
): boolean {
  const date =
    typeof dateInput === "string"
      ? (() => {
          const [y, m, d] = dateInput.split("-").map(Number);
          return new Date(y, m - 1, d);
        })()
      : new Date(dateInput);

  date.setHours(0, 0, 0, 0);

  const { startOfWeek, endOfWeek } = getCurrentWeekRange(referenceDate);
  const start = new Date(startOfWeek);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endOfWeek);
  end.setHours(23, 59, 59, 999);

  return date >= start && date <= end;
}

/**
 * Determina si un bloque horario específico ya concluyó respecto a la fecha y hora de referencia.
 * Cada bloque se deshabilita al terminar su intervalo (por defecto 30 min; ej. "21:30" caduca a las "22:00" / 10:00 PM).
 * @param dateISO Fecha del bloque en formato YYYY-MM-DD
 * @param slotStartTime Hora de inicio del bloque en formato 24h (ej. "14:30", "21:30")
 * @param slotDurationMinutes Duración del bloque en minutos (por defecto 30)
 * @param referenceDate Fecha y hora actual de referencia (por defecto new Date())
 */
export function isTimeSlotPast(
  dateISO: string | null | undefined,
  slotStartTime: string,
  slotDurationMinutes: number = 30,
  referenceDate: Date = new Date(),
): boolean {
  if (!dateISO) return true;

  const [y, m, d] = dateISO.split("-").map(Number);
  if (!y || !m || !d) return true;

  const slotDay = new Date(y, m - 1, d);
  slotDay.setHours(0, 0, 0, 0);

  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  if (slotDay < today) return true;
  if (slotDay > today) return false;

  const time24 = formatTime24(slotStartTime);
  const [sh, sm] = time24.split(":").map(Number);
  if (isNaN(sh) || isNaN(sm)) return false;

  const slotEndMinutes = sh * 60 + sm + slotDurationMinutes;
  const currentMinutes =
    referenceDate.getHours() * 60 + referenceDate.getMinutes();

  return currentMinutes >= slotEndMinutes;
}

/**
 * Determina si un bloque horario se encuentra dentro del colchón mínimo de anticipación
 * requerido para poder reservar (por defecto 4 horas = 240 minutos respecto a la hora actual).
 * Retorna true si el inicio del bloque es menor a (hora de referencia truncada al minuto + advanceMinutes).
 * @param dateISO Fecha del bloque en formato YYYY-MM-DD
 * @param slotStartTime Hora de inicio del bloque (ej. "14:30" o "2:30 PM")
 * @param advanceMinutes Minutos mínimos de anticipación requeridos (por defecto 240 = 4 horas)
 * @param referenceDate Fecha y hora actual de referencia (por defecto new Date())
 */
export function isTimeSlotWithinAdvanceBuffer(
  dateISO: string | null | undefined,
  slotStartTime: string,
  advanceMinutes: number = 240,
  referenceDate: Date = new Date(),
): boolean {
  if (!dateISO) return true;

  const [y, m, d] = dateISO.split("-").map(Number);
  if (!y || !m || !d) return true;

  const time24 = formatTime24(slotStartTime);
  const [sh, sm] = time24.split(":").map(Number);
  if (isNaN(sh) || isNaN(sm)) return false;

  const slotStart = new Date(y, m - 1, d, sh, sm, 0, 0);
  const refAtMinute = new Date(referenceDate);
  refAtMinute.setSeconds(0, 0);

  const minAllowedTimestamp = refAtMinute.getTime() + advanceMinutes * 60_000;
  return slotStart.getTime() < minAllowedTimestamp;
}
