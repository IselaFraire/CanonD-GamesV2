import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { FirebaseError } from "firebase/app";
import type { IBookingService } from "../IBookingService";
import type { BookingSlot, BlockedSlot, MachineId } from "../../types";
import { getFirebaseServices } from "../../config/firebaseConfig";

export class SlotCollisionError extends Error {
  readonly code = "already-exists";

  constructor(
    message: string = "El horario seleccionado acaba de ser ocupado o bloqueado. Se actualizó la disponibilidad.",
  ) {
    super(message);
    this.name = "SlotCollisionError";
  }
}

interface CreateBookingResponse {
  booking: BookingSlot;
}

interface LookupBookingsResponse {
  bookings: BookingSlot[];
}

interface CancelBookingResponse {
  success: boolean;
  message: string;
}

function normalizePublicBooking(
  id: string,
  raw: Record<string, unknown>,
): BookingSlot {
  const bookedByRaw = (raw.bookedBy as Record<string, unknown> | undefined) ?? {};
  return {
    id,
    machineId: (raw.machineId as MachineId) || "machine-1",
    date: String(raw.date || ""),
    time: String(raw.time || ""),
    durationMinutes: Number(raw.durationMinutes || 60),
    bookedBy: {
      nickname: String(bookedByRaw.nickname || "Jugador"),
      phone: String(bookedByRaw.phone || ""),
      email: bookedByRaw.email ? String(bookedByRaw.email) : undefined,
    },
    cancellationPin: String(raw.cancellationPin || ""),
    allowVersus: Boolean(raw.allowVersus),
    sessionType: (raw.sessionType as BookingSlot["sessionType"]) || "Entrenamiento",
    streamFacebookLive: Boolean(raw.streamFacebookLive),
    partnerName: raw.partnerName ? String(raw.partnerName) : undefined,
    createdAt: raw.createdAt ? String(raw.createdAt) : undefined,
  };
}

function mapCallableError(error: unknown, fallbackMessage: string): Error {
  if (error instanceof SlotCollisionError) {
    return error;
  }

  if (error instanceof FirebaseError) {
    if (
      error.code === "functions/already-exists" ||
      error.code === "already-exists"
    ) {
      return new SlotCollisionError(
        error.message ||
          "Uno o más bloques seleccionados ya fueron ocupados por otro jugador.",
      );
    }

    if (
      error.code === "functions/invalid-argument" ||
      error.code === "functions/failed-precondition"
    ) {
      return new Error(error.message || fallbackMessage);
    }

    if (error.code === "functions/unavailable") {
      return new Error(
        "Servicio temporalmente no disponible. Verifica tu conexión e inténtalo de nuevo.",
      );
    }
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error(fallbackMessage);
}

export class FirebaseBookingService implements IBookingService {
  async getBookings(): Promise<BookingSlot[]> {
    const { db, auth } = getFirebaseServices();

    // Si hay sesión administrativa activa, intentar leer colección completa `bookings`
    if (auth.currentUser) {
      try {
        const adminSnapshot = await getDocs(collection(db, "bookings"));
        if (!adminSnapshot.empty) {
          return adminSnapshot.docs.map((docSnap) =>
            normalizePublicBooking(
              docSnap.id,
              docSnap.data() as Record<string, unknown>,
            ),
          );
        }
      } catch {
        // Fallback seguro a colección pública sanitizada si aún no tiene permisos o está vacía
      }
    }

    const publicSnapshot = await getDocs(collection(db, "bookings_public"));
    return publicSnapshot.docs.map((docSnap) =>
      normalizePublicBooking(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
      ),
    );
  }

  async getBookingsByMachineAndDate(
    machineId: MachineId,
    date: string,
  ): Promise<BookingSlot[]> {
    const { db } = getFirebaseServices();
    const q = query(
      collection(db, "bookings_public"),
      where("machineId", "==", machineId),
      where("date", "==", date),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      normalizePublicBooking(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
      ),
    );
  }

  async addBooking(booking: BookingSlot): Promise<BookingSlot> {
    const { functions } = getFirebaseServices();
    const createBookingFn = httpsCallable<BookingSlot, CreateBookingResponse>(
      functions,
      "createBooking",
    );

    try {
      const response = await createBookingFn(booking);
      return response.data.booking;
    } catch (error) {
      throw mapCallableError(
        error,
        "No fue posible registrar la reservación en el servidor.",
      );
    }
  }

  async getBookingsByPhoneAndPin(
    phone: string,
    pin: string,
  ): Promise<BookingSlot[]> {
    const { functions } = getFirebaseServices();
    const lookupFn = httpsCallable<
      { phone: string; pin: string },
      LookupBookingsResponse
    >(functions, "lookupBookingsByPhoneAndPin");

    try {
      const response = await lookupFn({
        phone: phone.trim(),
        pin: pin.trim(),
      });
      return response.data.bookings ?? [];
    } catch (error) {
      throw mapCallableError(
        error,
        "No se pudieron consultar tus reservaciones en este momento.",
      );
    }
  }

  async cancelBooking(
    bookingId: string,
    pin: string,
  ): Promise<{ success: boolean; message: string }> {
    const { functions } = getFirebaseServices();
    const cancelFn = httpsCallable<
      { bookingId: string; pin: string },
      CancelBookingResponse
    >(functions, "cancelBookingWithPin");

    try {
      const response = await cancelFn({
        bookingId,
        pin: pin.trim(),
      });
      return response.data;
    } catch (error) {
      const mapped = mapCallableError(
        error,
        "No fue posible cancelar la reservación.",
      );
      return {
        success: false,
        message: mapped.message,
      };
    }
  }

  async adminCancelBooking(bookingId: string): Promise<boolean> {
    const { db } = getFirebaseServices();
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, "bookings", bookingId));
      batch.delete(doc(db, "bookings_public", bookingId));
      await batch.commit();
      return true;
    } catch (err) {
      console.error("Error en cancelación administrativa Firebase:", err);
      return false;
    }
  }

  async getBlockedSlots(): Promise<BlockedSlot[]> {
    const { db } = getFirebaseServices();
    const snapshot = await getDocs(collection(db, "blocked_slots"));
    return snapshot.docs.map((docSnap) => {
      const raw = docSnap.data() as Omit<BlockedSlot, "id">;
      return {
        ...raw,
        id: docSnap.id,
      };
    });
  }

  async blockTimeSlot(
    machineId: MachineId,
    date: string,
    time: string,
    reason: string,
    blockedBy: string,
  ): Promise<BlockedSlot> {
    const { db } = getFirebaseServices();
    const id = crypto.randomUUID();
    const newBlock: BlockedSlot = {
      id,
      machineId,
      date,
      time,
      durationMinutes: 30,
      reason: reason || "Mantenimiento",
      blockedBy: blockedBy || "Admin",
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, "blocked_slots", id), newBlock);
    return newBlock;
  }

  async unblockTimeSlot(blockedSlotId: string): Promise<boolean> {
    const { db } = getFirebaseServices();
    try {
      await deleteDoc(doc(db, "blocked_slots", blockedSlotId));
      return true;
    } catch (err) {
      console.error("Error desbloqueando horario en Firebase:", err);
      return false;
    }
  }
}
