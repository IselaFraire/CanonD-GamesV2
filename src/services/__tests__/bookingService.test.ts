import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MockBookingService, SlotCollisionError } from "../bookingService";
import type { BookingSlot } from "../../types";
import { formatDateToISO } from "../../utils/dateUtils";

function createSampleBooking(overrides: Partial<BookingSlot> = {}): BookingSlot {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    id: "booking-test-1",
    machineId: "machine-1",
    date: formatDateToISO(tomorrow),
    time: "16:00",
    durationMinutes: 60,
    bookedBy: {
      nickname: "PlayerOne",
      phone: "4921234567",
      email: "player1@test.com",
    },
    cancellationPin: "4321",
    allowVersus: false,
    sessionType: "Entrenamiento",
    streamFacebookLive: false,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("MockBookingService", () => {
  let service: MockBookingService;

  beforeEach(() => {
    localStorage.clear();
    service = new MockBookingService();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("agrega y consulta reservaciones por máquina y fecha", async () => {
    const sample = createSampleBooking();
    await service.addBooking(sample);

    const all = await service.getBookings();
    expect(all).toHaveLength(1);

    const matching = await service.getBookingsByMachineAndDate(
      "machine-1",
      sample.date,
    );
    expect(matching).toHaveLength(1);

    const otherMachine = await service.getBookingsByMachineAndDate(
      "machine-2",
      sample.date,
    );
    expect(otherMachine).toHaveLength(0);
  });

  it("previene colisión de horarios con otra reserva o bloqueo en la misma máquina y fecha", async () => {
    const base = createSampleBooking({
      id: "b-1",
      machineId: "machine-1",
      time: "16:00",
      durationMinutes: 60, // Ocupa 16:00 - 17:00
    });
    await service.addBooking(base);

    // Solapamiento parcial (16:30 - 17:30) en la misma máquina debe lanzar SlotCollisionError
    const overlapping = createSampleBooking({
      id: "b-overlap",
      machineId: "machine-1",
      date: base.date,
      time: "16:30",
      durationMinutes: 60,
    });
    await expect(service.addBooking(overlapping)).rejects.toBeInstanceOf(
      SlotCollisionError,
    );

    // Mismo horario en Máquina 2 sí está permitido
    const machine2SameTime = createSampleBooking({
      id: "b-m2",
      machineId: "machine-2",
      date: base.date,
      time: "16:00",
      durationMinutes: 60,
    });
    await expect(service.addBooking(machine2SameTime)).resolves.toEqual(
      machine2SameTime,
    );

    // Horario contiguo (17:00 - 18:00) en Máquina 1 está permitido si no está bloqueado
    await service.blockTimeSlot(
      "machine-1",
      base.date,
      "17:30",
      "Mantenimiento",
      "Admin",
    );
    const collidingWithBlock = createSampleBooking({
      id: "b-block-collision",
      machineId: "machine-1",
      date: base.date,
      time: "17:00",
      durationMinutes: 60, // 17:00 - 18:00 choca con bloqueo de 17:30
    });
    await expect(service.addBooking(collidingWithBlock)).rejects.toBeInstanceOf(
      SlotCollisionError,
    );
  });

  it("busca reservaciones por teléfono y PIN de cancelación", async () => {
    const sample = createSampleBooking();
    await service.addBooking(sample);

    const found = await service.getBookingsByPhoneAndPin("4921234567", "4321");
    expect(found).toHaveLength(1);

    const notFound = await service.getBookingsByPhoneAndPin(
      "4921234567",
      "0000",
    );
    expect(notFound).toHaveLength(0);
  });

  it("valida PIN y límite de fecha al cancelar una reservación", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 11, 9, 0, 0)); // 9:00 AM (+7h antes del turno de 16:00)

    const futureBooking = createSampleBooking({ id: "b-future" });
    const todayISO = formatDateToISO(new Date());
    const sameDayBooking = createSampleBooking({
      id: "b-today",
      date: todayISO,
      time: "16:00",
    });

    await service.addBooking(futureBooking);
    await service.addBooking(sameDayBooking);

    const wrongPin = await service.cancelBooking("b-future", "9999");
    expect(wrongPin.success).toBe(false);

    const sameDayAttempt = await service.cancelBooking("b-today", "4321");
    expect(sameDayAttempt.success).toBe(false);

    const validCancel = await service.cancelBooking("b-future", "4321");
    expect(validCancel.success).toBe(true);

    const adminCancel = await service.adminCancelBooking("b-today");
    expect(adminCancel).toBe(true);
    expect(await service.getBookings()).toHaveLength(0);
  });

  it("rechaza crear una reservación con menos de 4 horas de anticipación", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 11, 13, 0, 0)); // 1:00 PM

    const tooSoonBooking = createSampleBooking({
      id: "b-too-soon",
      date: "2026-11-11",
      time: "16:30", // Solo 3h 30m de anticipación
    });
    await expect(service.addBooking(tooSoonBooking)).rejects.toThrow(
      /4 horas de anticipación/i,
    );

    const allowedBooking = createSampleBooking({
      id: "b-allowed-4h",
      date: "2026-11-11",
      time: "17:00", // Exactamente 4h de anticipación
    });
    await expect(service.addBooking(allowedBooking)).resolves.toEqual(
      allowedBooking,
    );
  });

  it("bloquea y desbloquea horarios por mantenimiento", async () => {
    const blocked = await service.blockTimeSlot(
      "machine-2",
      "2026-12-02",
      "17:30",
      "Limpieza de sensores",
      "Admin_CanonD",
    );

    expect(blocked.machineId).toBe("machine-2");
    expect(await service.getBlockedSlots()).toHaveLength(1);

    const unblocked = await service.unblockTimeSlot(blocked.id);
    expect(unblocked).toBe(true);
    expect(await service.getBlockedSlots()).toHaveLength(0);
  });

  it("migra datos heredados desde canond-games-storage si existen", async () => {
    const legacyBooking = createSampleBooking({ id: "legacy-1" });
    localStorage.setItem(
      "canond-games-storage",
      JSON.stringify({
        state: {
          bookings: [legacyBooking],
          blockedSlots: [],
        },
      }),
    );

    const bookings = await service.getBookings();
    expect(bookings).toHaveLength(1);
    expect(bookings[0].id).toBe("legacy-1");
  });
});
