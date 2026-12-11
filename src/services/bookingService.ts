import {
  SlotCollisionError,
  type IBookingService,
} from "./IBookingService";
import type { BookingSlot, BlockedSlot, MachineId } from "../types";
import {
  MIN_BOOKING_ADVANCE_HOURS,
  MIN_BOOKING_ADVANCE_MINUTES,
  SLOT_DURATION_MINUTES,
} from "../config/scheduleConfig";
import {
  canCancelBooking,
  formatTime24,
  isTimeSlotPast,
  isTimeSlotWithinAdvanceBuffer,
} from "../utils/dateUtils";

export { SlotCollisionError };

const BOOKINGS_STORAGE_KEY = "canond_bookings_data";

interface StoredBookingData {
  bookings: BookingSlot[];
  blockedSlots: BlockedSlot[];
}

function parseMinutesFromMidnight(timeStr: string): number {
  const normalized = formatTime24(timeStr);
  const [hoursStr, minutesStr] = normalized.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return -1;
  return hours * 60 + minutes;
}

function hasTimeRangeOverlap(
  startA: string,
  durationA: number,
  startB: string,
  durationB: number,
): boolean {
  const minStartA = parseMinutesFromMidnight(startA);
  const minStartB = parseMinutesFromMidnight(startB);
  if (minStartA < 0 || minStartB < 0) {
    return formatTime24(startA) === formatTime24(startB);
  }
  const minEndA = minStartA + Math.max(30, durationA);
  const minEndB = minStartB + Math.max(30, durationB);
  return minStartA < minEndB && minStartB < minEndA;
}

function getStoredData(): StoredBookingData {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        bookings: Array.isArray(parsed?.bookings) ? parsed.bookings : [],
        blockedSlots: Array.isArray(parsed?.blockedSlots)
          ? parsed.blockedSlots
          : [],
      };
    }

    const legacyRaw = localStorage.getItem("canond-games-storage");
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      const migrated: StoredBookingData = {
        bookings: Array.isArray(legacyParsed?.state?.bookings)
          ? legacyParsed.state.bookings
          : [],
        blockedSlots: Array.isArray(legacyParsed?.state?.blockedSlots)
          ? legacyParsed.state.blockedSlots
          : [],
      };
      if (migrated.bookings.length > 0 || migrated.blockedSlots.length > 0) {
        localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }

    return { bookings: [], blockedSlots: [] };
  } catch {
    return { bookings: [], blockedSlots: [] };
  }
}

function saveStoredData(data: StoredBookingData): void {
  try {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Error persistiendo datos de reservas en localStorage:", err);
  }
}

export class MockBookingService implements IBookingService {
  async getBookings(): Promise<BookingSlot[]> {
    return getStoredData().bookings;
  }

  async getBookingsByMachineAndDate(
    machineId: MachineId,
    date: string,
  ): Promise<BookingSlot[]> {
    const { bookings } = getStoredData();
    return bookings.filter((b) => b.machineId === machineId && b.date === date);
  }

  async addBooking(booking: BookingSlot): Promise<BookingSlot> {
    if (
      isTimeSlotPast(booking.date, booking.time, SLOT_DURATION_MINUTES) ||
      isTimeSlotWithinAdvanceBuffer(
        booking.date,
        booking.time,
        MIN_BOOKING_ADVANCE_MINUTES,
      )
    ) {
      throw new Error(
        `Las reservaciones requieren al menos ${MIN_BOOKING_ADVANCE_HOURS} horas de anticipación.`,
      );
    }

    const data = getStoredData();

    const collidesWithBooking = data.bookings.some(
      (existing) =>
        existing.machineId === booking.machineId &&
        existing.date === booking.date &&
        hasTimeRangeOverlap(
          booking.time,
          booking.durationMinutes || 60,
          existing.time,
          existing.durationMinutes || 60,
        ),
    );

    const collidesWithBlock = data.blockedSlots.some(
      (blocked) =>
        blocked.machineId === booking.machineId &&
        blocked.date === booking.date &&
        hasTimeRangeOverlap(
          booking.time,
          booking.durationMinutes || 60,
          blocked.time,
          blocked.durationMinutes || 30,
        ),
    );

    if (collidesWithBooking || collidesWithBlock) {
      throw new SlotCollisionError(
        "El horario seleccionado ya se encuentra ocupado o en mantenimiento. Elige otro bloque disponible.",
      );
    }

    data.bookings.push(booking);
    saveStoredData(data);
    return booking;
  }

  async cancelBooking(
    bookingId: string,
    pin: string,
  ): Promise<{ success: boolean; message: string }> {
    const data = getStoredData();
    const target = data.bookings.find((b) => b.id === bookingId);

    if (!target) {
      return {
        success: false,
        message: "No se encontró la reservación especificada.",
      };
    }

    if (target.cancellationPin !== pin) {
      return {
        success: false,
        message: "El PIN ingresado es incorrecto para esta reservación.",
      };
    }

    if (!canCancelBooking(target.date)) {
      return {
        success: false,
        message:
          "El límite para cancelar es hasta un día antes. Las reservas para el mismo día no pueden ser canceladas.",
      };
    }

    data.bookings = data.bookings.filter((b) => b.id !== bookingId);
    saveStoredData(data);
    return { success: true, message: "Reservación cancelada exitosamente." };
  }

  async adminCancelBooking(bookingId: string): Promise<boolean> {
    const data = getStoredData();
    const exists = data.bookings.some((b) => b.id === bookingId);
    if (!exists) return false;
    data.bookings = data.bookings.filter((b) => b.id !== bookingId);
    saveStoredData(data);
    return true;
  }

  async getBookingsByPhoneAndPin(
    phone: string,
    pin: string,
  ): Promise<BookingSlot[]> {
    const cleanPhone = phone.trim();
    const cleanPin = pin.trim();
    const { bookings } = getStoredData();
    return bookings.filter(
      (b) =>
        b.bookedBy?.phone?.trim() === cleanPhone &&
        b.cancellationPin?.trim() === cleanPin,
    );
  }

  async getBlockedSlots(): Promise<BlockedSlot[]> {
    return getStoredData().blockedSlots;
  }

  async blockTimeSlot(
    machineId: MachineId,
    date: string,
    time: string,
    reason: string,
    blockedBy: string,
  ): Promise<BlockedSlot> {
    const data = getStoredData();
    const newBlock: BlockedSlot = {
      id: crypto.randomUUID(),
      machineId,
      date,
      time,
      durationMinutes: 30,
      reason: reason || "Mantenimiento",
      blockedBy: blockedBy || "Admin",
      createdAt: new Date().toISOString(),
    };
    data.blockedSlots.push(newBlock);
    saveStoredData(data);
    return newBlock;
  }

  async unblockTimeSlot(blockedSlotId: string): Promise<boolean> {
    const data = getStoredData();
    const initialLen = data.blockedSlots.length;
    data.blockedSlots = data.blockedSlots.filter((b) => b.id !== blockedSlotId);
    if (data.blockedSlots.length !== initialLen) {
      saveStoredData(data);
      return true;
    }
    return false;
  }
}

class LazyFirebaseBookingService implements IBookingService {
  private delegatePromise?: Promise<IBookingService>;

  private getDelegate(): Promise<IBookingService> {
    this.delegatePromise ??= import("./firebase/firebaseBookingService").then(
      ({ FirebaseBookingService }) => new FirebaseBookingService(),
    );
    return this.delegatePromise;
  }

  async getBookings(): Promise<BookingSlot[]> {
    return (await this.getDelegate()).getBookings();
  }

  async getBookingsByMachineAndDate(
    machineId: MachineId,
    date: string,
  ): Promise<BookingSlot[]> {
    return (await this.getDelegate()).getBookingsByMachineAndDate(
      machineId,
      date,
    );
  }

  async addBooking(booking: BookingSlot): Promise<BookingSlot> {
    return (await this.getDelegate()).addBooking(booking);
  }

  async cancelBooking(
    bookingId: string,
    pin: string,
  ): Promise<{ success: boolean; message: string }> {
    return (await this.getDelegate()).cancelBooking(bookingId, pin);
  }

  async adminCancelBooking(bookingId: string): Promise<boolean> {
    return (await this.getDelegate()).adminCancelBooking(bookingId);
  }

  async getBookingsByPhoneAndPin(
    phone: string,
    pin: string,
  ): Promise<BookingSlot[]> {
    return (await this.getDelegate()).getBookingsByPhoneAndPin(phone, pin);
  }

  async getBlockedSlots(): Promise<BlockedSlot[]> {
    return (await this.getDelegate()).getBlockedSlots();
  }

  async blockTimeSlot(
    machineId: MachineId,
    date: string,
    time: string,
    reason: string,
    blockedBy: string,
  ): Promise<BlockedSlot> {
    return (await this.getDelegate()).blockTimeSlot(
      machineId,
      date,
      time,
      reason,
      blockedBy,
    );
  }

  async unblockTimeSlot(blockedSlotId: string): Promise<boolean> {
    return (await this.getDelegate()).unblockTimeSlot(blockedSlotId);
  }
}

export const bookingService: IBookingService =
  import.meta.env.VITE_DATA_PROVIDER === "firebase"
    ? new LazyFirebaseBookingService()
    : new MockBookingService();
