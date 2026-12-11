import { useCallback, useEffect, useMemo } from "react";
import { useBookingStore } from "../../store/bookingStore";
import { useCurrentTime } from "../../hooks/useCurrentTime";
import {
  ARCADE_SCHEDULE_SLOTS,
  MIN_BOOKING_ADVANCE_MINUTES,
  SLOT_DURATION_MINUTES,
} from "../../config/scheduleConfig";
import {
  formatTime12,
  formatTime24,
  isDateWithinAllowedBookingWeek,
  isTimeSlotPast,
  isTimeSlotWithinAdvanceBuffer,
} from "../../utils/dateUtils";

export type BaseSlotStatus =
  | "available"
  | "occupied"
  | "blocked"
  | "expired"
  | "too_soon";

export interface FitCheckResult {
  fits: boolean;
  reason?: "closing" | "collision" | "no_duration";
  conflictTime12?: string;
}

export const useSlotHelpers = () => {
  const now = useCurrentTime();
  const {
    selectedMachine,
    selectedDate,
    selectedDuration,
    selectedSlots,
    setSelectedSlots,
    bookings,
    blockedSlots,
    isInitialized,
    isLoading,
  } = useBookingStore();

  const requiredSlotsCount = Math.floor(selectedDuration / 30);

  const currentMachineBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.machineId === selectedMachine && b.date === selectedDate,
      ),
    [bookings, selectedMachine, selectedDate],
  );

  const currentMachineBlocked = useMemo(
    () =>
      (blockedSlots || []).filter(
        (b) => b.machineId === selectedMachine && b.date === selectedDate,
      ),
    [blockedSlots, selectedMachine, selectedDate],
  );

  const isDateAllowed = selectedDate
    ? isDateWithinAllowedBookingWeek(selectedDate, now)
    : false;

  const isDayScheduleClosed =
    isDateAllowed &&
    Boolean(selectedDate) &&
    ARCADE_SCHEDULE_SLOTS.every((time) =>
      isTimeSlotPast(selectedDate, time, SLOT_DURATION_MINUTES, now),
    );

  const isDayAdvanceWindowClosed =
    isDateAllowed &&
    Boolean(selectedDate) &&
    !isDayScheduleClosed &&
    ARCADE_SCHEDULE_SLOTS.every(
      (time) =>
        isTimeSlotPast(selectedDate, time, SLOT_DURATION_MINUTES, now) ||
        isTimeSlotWithinAdvanceBuffer(
          selectedDate,
          time,
          MIN_BOOKING_ADVANCE_MINUTES,
          now,
        ),
    );

  useEffect(() => {
    if (
      selectedSlots.length > 0 &&
      selectedSlots.some(
        (slot) =>
          isTimeSlotPast(selectedDate, slot, SLOT_DURATION_MINUTES, now) ||
          isTimeSlotWithinAdvanceBuffer(
            selectedDate,
            slot,
            MIN_BOOKING_ADVANCE_MINUTES,
            now,
          ),
      )
    ) {
      setSelectedSlots([]);
    }
  }, [selectedSlots, selectedDate, now, setSelectedSlots]);

  const getBaseStatus = useCallback(
    (time: string): BaseSlotStatus => {
      const isBlocked = currentMachineBlocked.some((b) => {
        const normalized = formatTime24(b.time);
        const startIdx = ARCADE_SCHEDULE_SLOTS.indexOf(normalized);
        if (startIdx === -1) {
          const [bh, bm] = normalized.split(":").map(Number);
          if (isNaN(bh) || isNaN(bm)) return false;
          const bStart = bh * 60 + bm;
          const bEnd = bStart + (b.durationMinutes || 30);
          const [th, tm] = time.split(":").map(Number);
          const slotMin = th * 60 + tm;
          return slotMin >= bStart && slotMin < bEnd;
        }
        const count = Math.max(1, Math.floor((b.durationMinutes || 30) / 30));
        return ARCADE_SCHEDULE_SLOTS.slice(startIdx, startIdx + count).includes(
          time,
        );
      });
      if (isBlocked) return "blocked";

      const isOccupied = currentMachineBookings.some((b) => {
        const startIdx = ARCADE_SCHEDULE_SLOTS.indexOf(b.time);
        if (startIdx === -1) return b.time === time;
        const count = Math.max(1, Math.floor((b.durationMinutes || 60) / 30));
        return ARCADE_SCHEDULE_SLOTS.slice(startIdx, startIdx + count).includes(
          time,
        );
      });
      if (isOccupied) return "occupied";

      if (isTimeSlotPast(selectedDate, time, SLOT_DURATION_MINUTES, now)) {
        return "expired";
      }

      if (
        isTimeSlotWithinAdvanceBuffer(
          selectedDate,
          time,
          MIN_BOOKING_ADVANCE_MINUTES,
          now,
        )
      ) {
        return "too_soon";
      }

      return "available";
    },
    [currentMachineBlocked, currentMachineBookings, selectedDate, now],
  );

  const checkDurationFit = useCallback(
    (startIndex: number): FitCheckResult => {
      if (requiredSlotsCount <= 0) {
        return { fits: false, reason: "no_duration" };
      }
      const candidates = ARCADE_SCHEDULE_SLOTS.slice(
        startIndex,
        startIndex + requiredSlotsCount,
      );
      if (candidates.length < requiredSlotsCount) {
        return { fits: false, reason: "closing" };
      }
      const conflictTime = candidates.find(
        (t) => getBaseStatus(t) !== "available",
      );
      if (conflictTime) {
        return {
          fits: false,
          reason: "collision",
          conflictTime12: formatTime12(conflictTime),
        };
      }
      return { fits: true };
    },
    [requiredSlotsCount, getBaseStatus],
  );

  return {
    slots: ARCADE_SCHEDULE_SLOTS,
    selectedMachine,
    selectedDuration,
    selectedSlots,
    setSelectedSlots,
    requiredSlotsCount,
    isDateAllowed,
    isDayScheduleClosed,
    isDayAdvanceWindowClosed,
    showInitialSkeleton: !isInitialized && isLoading,
    getBaseStatus,
    checkDurationFit,
  };
};
