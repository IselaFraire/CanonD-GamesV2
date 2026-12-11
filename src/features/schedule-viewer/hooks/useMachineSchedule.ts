import { useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useBookingStore } from "../../booking";
import type { MachineId } from "../../../types";
import {
  MIN_BOOKING_ADVANCE_MINUTES,
  SLOT_DURATION_MINUTES,
} from "../../../config/scheduleConfig";
import { useCurrentTime } from "../../../hooks/useCurrentTime";
import {
  getCurrentWeekRange,
  isDateInCurrentWeek,
  isDateWithinAllowedBookingWeek,
  isTimeSlotPast,
  isTimeSlotWithinAdvanceBuffer,
  formatDateToISO,
  formatTime24,
} from "../../../utils/dateUtils";
import {
  HOME_SCHEDULE_SLOTS,
  type DayOption,
  type SlotDetailedStatus,
} from "../machineScheduleConfig";

export const useMachineSchedule = () => {
  const navigate = useNavigate();
  const now = useCurrentTime();

  const {
    selectedDate,
    setSelectedDate,
    setSelectedMachine,
    setSelectedDuration,
    setSelectedSlots,
    bookings,
    blockedSlots,
  } = useBookingStore();

  // Fecha activa local: si selectedDate está dentro de la semana actual, la usamos.
  // Si no, seleccionamos la fecha actual (o primer día hábil).
  const activeDate = useMemo(() => {
    if (selectedDate && isDateInCurrentWeek(selectedDate, now)) {
      return selectedDate;
    }
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const todayISO = formatDateToISO(today);
    if (isDateInCurrentWeek(todayISO, now)) {
      return todayISO;
    }
    const { startOfWeek, endOfWeek } = getCurrentWeekRange(now);
    const cursor = new Date(startOfWeek);
    while (cursor <= endOfWeek) {
      if (cursor.getDay() !== 0) {
        return formatDateToISO(cursor);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return todayISO;
  }, [selectedDate, now]);

  // Lista de días hábiles de la semana actual para el selector compacto
  const daysOfWeek = useMemo<DayOption[]>(() => {
    const { startOfWeek, endOfWeek } = getCurrentWeekRange(now);
    const options: DayOption[] = [];
    const cursor = new Date(startOfWeek);
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const todayISO = formatDateToISO(today);

    const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

    while (cursor <= endOfWeek) {
      const dayIndex = cursor.getDay();
      // Excluir domingos (0)
      if (dayIndex !== 0) {
        const dateISO = formatDateToISO(cursor);
        const isPast = cursor < today;
        options.push({
          dateISO,
          dayLabel: dayNames[dayIndex],
          dayNumber: cursor.getDate(),
          isToday: dateISO === todayISO,
          isPast,
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    return options;
  }, [now]);

  // Función para determinar el estado de un bloque en una máquina dada
  const getSlotStatus = useCallback(
    (machineId: MachineId, time: string): SlotDetailedStatus => {
      // 1. Verificar bloqueos administrativos (soportando normalización HH:mm y duración)
      const blocked = (blockedSlots || []).find((b) => {
        if (b.machineId !== machineId || b.date !== activeDate) return false;
        const normalizedBlockTime = formatTime24(b.time);
        const startIdx = HOME_SCHEDULE_SLOTS.indexOf(normalizedBlockTime);
        if (startIdx === -1) {
          const [bh, bm] = normalizedBlockTime.split(":").map(Number);
          if (isNaN(bh) || isNaN(bm)) return false;
          const bStartMin = bh * 60 + bm;
          const bEndMin = bStartMin + (b.durationMinutes || 30);
          const [th, tm] = time.split(":").map(Number);
          const slotStartMin = th * 60 + tm;
          return slotStartMin >= bStartMin && slotStartMin < bEndMin;
        }
        const count = Math.max(
          1,
          Math.floor((b.durationMinutes || 30) / 30),
        );
        const coveredSlots = HOME_SCHEDULE_SLOTS.slice(startIdx, startIdx + count);
        return coveredSlots.includes(time);
      });
      if (blocked) {
        return {
          status: "blocked",
          booking: null,
          blocked,
          isOnlineMatch: false,
        };
      }

      // 2. Verificar reservas para esta máquina y fecha
      const machineBookings = bookings.filter(
        (b) => b.machineId === machineId && b.date === activeDate,
      );

      const booking = machineBookings.find((b) => {
        // Bloques ocupados por la duración de la reserva (en incrementos de 30 min)
        const startIndex = HOME_SCHEDULE_SLOTS.indexOf(b.time);
        if (startIndex === -1) {
          // En caso de que la reserva empiece en un horario no estándar
          // Convertimos a minutos para calcular colisión precisa
          const [bh, bm] = b.time.split(":").map(Number);
          const bStartMin = bh * 60 + bm;
          const bEndMin = bStartMin + (b.durationMinutes || 60);

          const [th, tm] = time.split(":").map(Number);
          const slotStartMin = th * 60 + tm;

          return slotStartMin >= bStartMin && slotStartMin < bEndMin;
        }

        const slotsCount = Math.max(
          1,
          Math.floor((b.durationMinutes || 60) / 30),
        );
        const bookedSlots = HOME_SCHEDULE_SLOTS.slice(
          startIndex,
          startIndex + slotsCount,
        );
        return bookedSlots.includes(time);
      });

      if (!booking) {
        // 3. Si el bloque ya terminó en la fecha/hora actual (ej. después de las 10:00 PM), marcar como expirado
        if (isTimeSlotPast(activeDate, time, SLOT_DURATION_MINUTES, now)) {
          return {
            status: "expired",
            booking: null,
            blocked: null,
            isOnlineMatch: false,
          };
        }

        // 4. Si el bloque aún no ocurre pero está dentro del colchón de 4 horas, inhabilitar reserva
        if (
          isTimeSlotWithinAdvanceBuffer(
            activeDate,
            time,
            MIN_BOOKING_ADVANCE_MINUTES,
            now,
          )
        ) {
          return {
            status: "too_soon",
            booking: null,
            blocked: null,
            isOnlineMatch: false,
          };
        }

        return {
          status: "available",
          booking: null,
          blocked: null,
          isOnlineMatch: false,
        };
      }

      const isOnlineMatch = booking.sessionType === "Online match";
      const partnerName =
        booking.partnerName?.trim() || booking.versusPartner?.nickname?.trim();

      return {
        status: isOnlineMatch ? "versus" : "occupied",
        booking,
        blocked: null,
        nickname: booking.bookedBy?.nickname || "Apartado",
        sessionType: booking.sessionType,
        partnerName: partnerName || undefined,
        isOnlineMatch,
      };
    },
    [blockedSlots, bookings, activeDate, now],
  );

  // Validación de regla de negocio: ¿la fecha activa permite reservas?
  // Solo se puede reservar en días no pasados (hoy y posteriores) y de lunes a sábado de la semana en curso.
  const isBookingAllowedForActiveDate = useMemo(() => {
    return isDateWithinAllowedBookingWeek(activeDate, now);
  }, [activeDate, now]);

  // Resumen de disponibilidad de ambas máquinas para la fecha activa (excluyendo horarios ya vencidos)
  const machine1Stats = useMemo(() => {
    let available = 0;
    let occupied = 0;
    let blocked = 0;
    HOME_SCHEDULE_SLOTS.forEach((time) => {
      const st = getSlotStatus("machine-1", time);
      if (st.status === "available" && isBookingAllowedForActiveDate) {
        available++;
      } else if (st.status === "blocked") {
        blocked++;
      } else if (st.status === "occupied" || st.status === "versus") {
        occupied++;
      }
    });
    return { available, occupied, blocked };
  }, [getSlotStatus, isBookingAllowedForActiveDate]);

  const machine2Stats = useMemo(() => {
    let available = 0;
    let occupied = 0;
    let blocked = 0;
    HOME_SCHEDULE_SLOTS.forEach((time) => {
      const st = getSlotStatus("machine-2", time);
      if (st.status === "available" && isBookingAllowedForActiveDate) {
        available++;
      } else if (st.status === "blocked") {
        blocked++;
      } else if (st.status === "occupied" || st.status === "versus") {
        occupied++;
      }
    });
    return { available, occupied, blocked };
  }, [getSlotStatus, isBookingAllowedForActiveDate]);

  // Manejo de clic en un horario libre: Redirigir a /reservaciones seleccionando solo máquina y día.
  // Si el horario específico ya terminó o está dentro del colchón de 4h, impedir navegación.
  const handleSlotSelect = (machineId: MachineId, slotTime?: string) => {
    if (!isBookingAllowedForActiveDate) return;
    if (
      slotTime &&
      (isTimeSlotPast(activeDate, slotTime, SLOT_DURATION_MINUTES, now) ||
        isTimeSlotWithinAdvanceBuffer(
          activeDate,
          slotTime,
          MIN_BOOKING_ADVANCE_MINUTES,
          now,
        ))
    ) {
      return;
    }
    setSelectedMachine(machineId);
    setSelectedDate(activeDate);
    setSelectedDuration(0);
    setSelectedSlots([]);
    navigate("/reservaciones");
  };

  return {
    activeDate,
    daysOfWeek,
    setActiveDate: setSelectedDate,
    isBookingAllowed: isBookingAllowedForActiveDate,
    getSlotStatus,
    machine1Stats,
    machine2Stats,
    handleSlotSelect,
  };
};
