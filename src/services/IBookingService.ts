import type { BookingSlot, BlockedSlot, MachineId } from "../types";

export interface IBookingService {
  getBookings(): Promise<BookingSlot[]>;
  getBookingsByMachineAndDate(
    machineId: MachineId,
    date: string,
  ): Promise<BookingSlot[]>;
  addBooking(booking: BookingSlot): Promise<BookingSlot>;
  cancelBooking(
    bookingId: string,
    pin: string,
  ): Promise<{ success: boolean; message: string }>;
  adminCancelBooking(bookingId: string): Promise<boolean>;
  getBookingsByPhoneAndPin(phone: string, pin: string): Promise<BookingSlot[]>;
  getBlockedSlots(): Promise<BlockedSlot[]>;
  blockTimeSlot(
    machineId: MachineId,
    date: string,
    time: string,
    reason: string,
    blockedBy: string,
  ): Promise<BlockedSlot>;
  unblockTimeSlot(blockedSlotId: string): Promise<boolean>;
}
