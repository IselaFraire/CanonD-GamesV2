import React, { useState, useMemo } from "react";
import { useAuthStore } from "../features/auth";
import { useBookingStore } from "../features/booking";
import { useUiStore } from "../store/uiStore";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import {
  formatDateDMY,
  formatDateToISO,
  getCurrentWeekRange,
  isDateWithinAllowedBookingWeek,
  isTimeSlotPast,
} from "../utils/dateUtils";
import {
  ARCADE_SCHEDULE_SLOTS,
  DEFAULT_START_TIME,
  SLOT_DURATION_MINUTES,
} from "../config/scheduleConfig";
import type { MachineId } from "../types";
import {
  AdminQuickMetrics,
  AdminBookingsTable,
  AdminBlockedSlotsSection,
  AdminRulesSection,
  AdminBlockModal,
} from "../features/admin";

function getRecommendedBlockDate(preferredDate?: string): string {
  const now = new Date();
  const isDayStillOpen = (dateISO: string) =>
    ARCADE_SCHEDULE_SLOTS.some(
      (slot) => !isTimeSlotPast(dateISO, slot, SLOT_DURATION_MINUTES, now),
    );

  if (
    preferredDate &&
    isDateWithinAllowedBookingWeek(preferredDate, now) &&
    isDayStillOpen(preferredDate)
  ) {
    return preferredDate;
  }

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const { endOfWeek } = getCurrentWeekRange(now);
  const cursor = new Date(today);

  while (cursor <= endOfWeek) {
    const iso = formatDateToISO(cursor);
    if (cursor.getDay() !== 0 && isDayStillOpen(iso)) {
      return iso;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return formatDateToISO(now);
}

export const AdminDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const {
    bookings,
    blockedSlots,
    selectedDate,
    adminCancelBooking,
    blockTimeSlot,
    unblockTimeSlot,
  } = useBookingStore();

  // Estados de Filtros
  const [filterMachine, setFilterMachine] = useState<"all" | MachineId>("all");
  const [filterDate, setFilterDate] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Estado del modal de bloqueo de horario
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockMachine, setBlockMachine] = useState<MachineId>("machine-1");
  const [blockDate, setBlockDate] = useState<string>(() =>
    getRecommendedBlockDate(selectedDate),
  );
  const [blockTimes, setBlockTimes] = useState<string[]>([DEFAULT_START_TIME]);
  const [blockReason, setBlockReason] = useState<string>(
    "Mantenimiento de sensores",
  );

  // Evitar scroll en la página de fondo cuando el modal de bloqueo está abierto
  useBodyScrollLock(isBlockModalOpen);

  const { requestConfirm, addToast } = useUiStore();

  const showNotification = (type: "success" | "error", message: string) => {
    addToast(type, message);
  };

  // Filtrado reactivo de reservaciones
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (filterMachine !== "all" && b.machineId !== filterMachine)
        return false;
      if (filterDate && b.date !== filterDate) return false;
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const nicknameMatch = b.bookedBy.nickname.toLowerCase().includes(term);
        const phoneMatch = b.bookedBy.phone.includes(term);
        const emailMatch = b.bookedBy.email?.toLowerCase().includes(term);
        if (!nicknameMatch && !phoneMatch && !emailMatch) return false;
      }
      return true;
    });
  }, [bookings, filterMachine, filterDate, searchTerm]);

  // Métricas rápidas
  const todayStr = formatDateToISO(new Date());
  const todayBookings = bookings.filter((b) => b.date === todayStr);
  const m1Bookings = bookings.filter((b) => b.machineId === "machine-1");
  const m2Bookings = bookings.filter((b) => b.machineId === "machine-2");

  // Horarios ya bloqueados para la máquina y fecha seleccionada en el modal
  const machineBlockedSlotsOnDate = useMemo(() => {
    return blockedSlots
      .filter((b) => b.machineId === blockMachine && b.date === blockDate)
      .map((b) => b.time);
  }, [blockedSlots, blockMachine, blockDate]);

  // Manejo de Cancelación Administrativa
  const handleAdminCancel = async (bookingId: string, playerName: string) => {
    const confirmDelete = await requestConfirm({
      title: "Cancelación Administrativa",
      message: `¿Confirmas la cancelación administrativa de la reserva de "${playerName}"?\nEl horario se liberará de inmediato.`,
      confirmLabel: "Cancelar reserva",
      cancelLabel: "Volver",
      variant: "danger",
    });
    if (!confirmDelete) return;

    const success = await adminCancelBooking(bookingId);
    if (success) {
      showNotification(
        "success",
        `Reserva de "${playerName}" cancelada con éxito.`,
      );
    } else {
      showNotification("error", "No se pudo cancelar la reserva seleccionada.");
    }
  };

  // Manejo de Bloqueo de Horario (soporta múltiples horarios)
  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDate || blockTimes.length === 0) {
      showNotification(
        "error",
        "Por favor selecciona al menos un horario para bloquear.",
      );
      return;
    }

    // Filtrar los que ya pudieran estar bloqueados para evitar duplicados
    const existingBlockedTimes = new Set(machineBlockedSlotsOnDate);
    const timesToBlock = blockTimes.filter((t) => !existingBlockedTimes.has(t));

    if (timesToBlock.length === 0) {
      showNotification(
        "error",
        "Los horarios seleccionados ya se encuentran bloqueados en esta máquina y fecha.",
      );
      return;
    }

    await Promise.all(
      timesToBlock.map((time) =>
        blockTimeSlot(
          blockMachine,
          blockDate,
          time,
          blockReason.trim() || "Mantenimiento",
          user?.nickname || "Admin",
        ),
      ),
    );

    const count = timesToBlock.length;
    showNotification(
      "success",
      `${count} horario${count > 1 ? "s" : ""} bloqueado${count > 1 ? "s" : ""} en ${
        blockMachine === "machine-1" ? "Máquina 1" : "Máquina 2"
      } para el ${formatDateDMY(blockDate)}.`,
    );
    setIsBlockModalOpen(false);
    setBlockTimes([DEFAULT_START_TIME]);
  };

  const handleRemoveBlock = async (blockId: string) => {
    await unblockTimeSlot(blockId);
    showNotification("success", "Bloqueo de horario retirado exitosamente.");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Cabecera del Panel */}
      <div className="p-5 sm:p-6 bg-surface-card/90 backdrop-blur-md border border-surface-border rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="hidden lg:block lg:w-44 shrink-0" aria-hidden="true" />

          <div className="text-center md:text-left lg:text-center min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black uppercase text-white">
              Panel de Administración
            </h1>
            <p className="text-xs text-zinc-400 font-bold mt-1 break-words">
              Bienvenido,{" "}
              <strong className="text-neon-yellow">{user?.nickname}</strong> (
              {user?.email})
            </p>
          </div>

          <div className="w-full md:w-auto lg:w-44 shrink-0 flex justify-center md:justify-end">
            <button
              type="button"
              onClick={() => {
                setBlockDate(getRecommendedBlockDate(selectedDate));
                setIsBlockModalOpen(true);
              }}
              className="w-full sm:w-auto py-2.5 px-4 rounded-xl font-bold text-xs uppercase bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-black border border-amber-500/50 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_0_15px_rgba(245,158,11,0.2)] active:scale-95"
            >
              Bloquear Horario
            </button>
          </div>
        </div>
      </div>

      {/* Métricas Rápidas */}
      <AdminQuickMetrics
        totalCount={bookings.length}
        todayCount={todayBookings.length}
        m1Count={m1Bookings.length}
        m2Count={m2Bookings.length}
      />

      {/* Tabla y Filtros de Reservaciones */}
      <AdminBookingsTable
        bookings={filteredBookings}
        filterMachine={filterMachine}
        onFilterMachineChange={setFilterMachine}
        filterDate={filterDate}
        onFilterDateChange={setFilterDate}
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        onCancelBooking={handleAdminCancel}
      />

      {/* Horarios Bloqueados por Mantenimiento */}
      <AdminBlockedSlotsSection
        blockedSlots={blockedSlots}
        onRemoveBlock={handleRemoveBlock}
      />

      {/* Reglamento / Normas de Trabajo */}
      <AdminRulesSection onNotify={showNotification} />

      {/* Modal de Bloqueo de Horario */}
      <AdminBlockModal
        isOpen={isBlockModalOpen}
        onClose={() => setIsBlockModalOpen(false)}
        blockMachine={blockMachine}
        onBlockMachineChange={setBlockMachine}
        blockDate={blockDate}
        onBlockDateChange={setBlockDate}
        blockTimes={blockTimes}
        onBlockTimesChange={setBlockTimes}
        blockReason={blockReason}
        onBlockReasonChange={setBlockReason}
        machineBlockedSlotsOnDate={machineBlockedSlotsOnDate}
        onSubmit={handleCreateBlock}
      />
    </div>
  );
};
