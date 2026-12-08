import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { UserProfile } from "../types/auth";
import type { BookingSlot, BlockedSlot, MachineId } from "../types";
import {
  getDefaultBookingDate,
  isDateWithinAllowedBookingWeek,
} from "../utils/dateUtils";
import {
  bookingService,
  SlotCollisionError,
} from "../services/bookingService";
import { useAuthStore } from "./authStore";

interface BookingState {
  currentUser: UserProfile;
  selectedMachine: MachineId;
  selectedDate: string;
  selectedDuration: number; // en minutos (30, 60, 90, 120)
  selectedSlots: string[]; // array de horarios seleccionados ej. ["14:30", "15:00"]
  lastConfirmedBooking: BookingSlot | null;
  bookings: BookingSlot[];
  blockedSlots: BlockedSlot[];
  isLoading: boolean;
  isInitialized: boolean;

  // Acciones de Selección de UI
  setSelectedMachine: (machine: MachineId) => void;
  setSelectedDate: (date: string) => void;
  setSelectedDuration: (duration: number) => void;
  setSelectedSlots: (slots: string[]) => void;
  setLastConfirmedBooking: (booking: BookingSlot | null) => void;
  resetSelection: () => void;

  // Operaciones de Datos (Asíncronas para compatibilidad inmediata con Backend)
  fetchBookings: () => Promise<void>;
  addBooking: (booking: BookingSlot) => Promise<BookingSlot>;
  cancelBooking: (
    bookingId: string,
    pin: string,
  ) => Promise<{ success: boolean; message: string }>;
  adminCancelBooking: (bookingId: string) => Promise<boolean>;
  blockTimeSlot: (
    machineId: MachineId,
    date: string,
    time: string,
    reason: string,
    blockedBy: string,
  ) => Promise<BlockedSlot>;
  unblockTimeSlot: (blockedSlotId: string) => Promise<boolean>;
  getBookingsByPhoneAndPin: (
    phone: string,
    pin: string,
  ) => Promise<BookingSlot[]>;
}

export const GUEST_BOOKING_USER: UserProfile = {
  id: "guest-user",
  nickname: "Invitado",
  email: "guest@canondgames.mx",
  skillLevel: "General",
  createdAt: "2024-01-01T00:00:00.000Z",
};

export const DEFAULT_USER: UserProfile = {
  id: "usr_mock_01",
  nickname: "FEEMT_Master",
  email: "player@canondgames.mx",
  skillLevel: "S19 / D18",
  createdAt: "2024-01-01T00:00:00.000Z",
};

export const getCurrentBookingUser = (): UserProfile => {
  return useAuthStore.getState().user ?? GUEST_BOOKING_USER;
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      currentUser: DEFAULT_USER,
      selectedMachine: "machine-1",
      selectedDate: getDefaultBookingDate(),
      selectedDuration: 60,
      selectedSlots: [],
      lastConfirmedBooking: null,
      bookings: [],
      blockedSlots: [],
      isLoading: false,
      isInitialized: false,

      setSelectedMachine: (machine) =>
        set({ selectedMachine: machine, selectedSlots: [] }),
      setSelectedDate: (date) => set({ selectedDate: date, selectedSlots: [] }),
      setSelectedDuration: (duration) =>
        set({ selectedDuration: duration, selectedSlots: [] }),
      setSelectedSlots: (slots) => set({ selectedSlots: slots }),
      setLastConfirmedBooking: (booking) =>
        set({ lastConfirmedBooking: booking }),

      resetSelection: () =>
        set({
          selectedSlots: [],
          lastConfirmedBooking: null,
        }),

      fetchBookings: async () => {
        set({ isLoading: true });
        try {
          const [bookings, blockedSlots] = await Promise.all([
            bookingService.getBookings(),
            bookingService.getBlockedSlots(),
          ]);
          set({ bookings, blockedSlots, isInitialized: true });
        } finally {
          set({ isLoading: false });
        }
      },

      addBooking: async (booking: BookingSlot) => {
        try {
          const saved = await bookingService.addBooking(booking);
          set((state) => ({
            bookings: [...state.bookings, saved],
            selectedSlots: [],
          }));
          return saved;
        } catch (error) {
          if (error instanceof SlotCollisionError) {
            set({ selectedSlots: [] });
            await get()
              .fetchBookings()
              .catch(() => {});
          }
          throw error;
        }
      },

      cancelBooking: async (bookingId: string, pin: string) => {
        const result = await bookingService.cancelBooking(bookingId, pin);
        if (result.success) {
          set((state) => ({
            bookings: state.bookings.filter((b) => b.id !== bookingId),
            lastConfirmedBooking:
              state.lastConfirmedBooking?.id === bookingId
                ? null
                : state.lastConfirmedBooking,
          }));
        }
        return result;
      },

      adminCancelBooking: async (bookingId: string) => {
        const success = await bookingService.adminCancelBooking(bookingId);
        if (success) {
          set((state) => ({
            bookings: state.bookings.filter((b) => b.id !== bookingId),
            lastConfirmedBooking:
              state.lastConfirmedBooking?.id === bookingId
                ? null
                : state.lastConfirmedBooking,
          }));
        }
        return success;
      },

      blockTimeSlot: async (machineId, date, time, reason, blockedBy) => {
        const newBlock = await bookingService.blockTimeSlot(
          machineId,
          date,
          time,
          reason,
          blockedBy,
        );
        set((state) => ({
          blockedSlots: [...state.blockedSlots, newBlock],
        }));
        return newBlock;
      },

      unblockTimeSlot: async (blockedSlotId: string) => {
        const success = await bookingService.unblockTimeSlot(blockedSlotId);
        if (success) {
          set((state) => ({
            blockedSlots: state.blockedSlots.filter(
              (b) => b.id !== blockedSlotId,
            ),
          }));
        }
        return success;
      },

      getBookingsByPhoneAndPin: async (phone: string, pin: string) => {
        return bookingService.getBookingsByPhoneAndPin(phone, pin);
      },
    }),
    {
      name: "canond_booking_ui_state",
      storage: createJSONStorage(() => localStorage),
      // Solo persistir selecciones transitorias del usuario (máquina, fecha, duración)
      partialize: (state) => ({
        selectedMachine: state.selectedMachine,
        selectedDate: state.selectedDate,
        selectedDuration: state.selectedDuration,
      }),
      // Validar al rehidratar: si la fecha guardada en localStorage ya pasó o no es hábil, actualizar al día disponible actual
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<BookingState> | undefined;
        const persistedDate = persisted?.selectedDate;
        const isPersistedDateValid =
          Boolean(persistedDate) &&
          isDateWithinAllowedBookingWeek(persistedDate!);

        return {
          ...currentState,
          ...persisted,
          selectedDate: isPersistedDateValid
            ? persistedDate!
            : getDefaultBookingDate(),
        };
      },
    },
  ),
);

// Carga inicial reactiva garantizada desde la fuente de verdad (bookingService)
if (typeof window !== "undefined") {
  useBookingStore
    .getState()
    .fetchBookings()
    .catch((err) => {
      console.error("Error inicializando bookings desde el servicio:", err);
    });
}
