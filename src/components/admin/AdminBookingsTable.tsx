import React, { useMemo } from "react";
import {
  Calendar,
  Clock,
  Gamepad2,
  CircleX,
  Search,
  Filter,
  Radio,
  Phone,
  Swords,
  Users,
} from "lucide-react";
import { CustomSelect } from "../ui/CustomSelect";
import { DatePickerCustom } from "../ui/DatePickerCustom";
import { DataTable } from "../ui/DataTable";
import type { DataTableColumn } from "../ui/DataTable";
import { usePagination } from "../../hooks/usePagination";
import { formatDateDMY, formatTimeSlotRange12 } from "../../utils/dateUtils";
import type { BookingSlot, MachineId } from "../../types";

interface AdminBookingsTableProps {
  bookings: BookingSlot[];
  filterMachine: "all" | MachineId;
  onFilterMachineChange: (machine: "all" | MachineId) => void;
  filterDate: string;
  onFilterDateChange: (date: string) => void;
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  onCancelBooking: (bookingId: string, playerName: string) => void;
}

export const AdminBookingsTable: React.FC<AdminBookingsTableProps> = ({
  bookings,
  filterMachine,
  onFilterMachineChange,
  filterDate,
  onFilterDateChange,
  searchTerm,
  onSearchTermChange,
  onCancelBooking,
}) => {
  const pagination = usePagination(bookings);

  const columns = useMemo<DataTableColumn<BookingSlot>[]>(
    () => [
      {
        key: "machine",
        header: "Máquina",
        width: "10.5rem",
        render: (b) => {
          const isM1 = b.machineId === "machine-1";
          return (
            <span
              className={`inline-flex items-center gap-1.5 font-bold ${
                isM1 ? "text-neon-pink" : "text-neon-cyan"
              }`}
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              {isM1 ? "Phoenix 1 (M1)" : "Phoenix 2 (M2)"}
            </span>
          );
        },
      },
      {
        key: "dateAndSlot",
        header: "Fecha y Turno",
        width: "14.5rem",
        render: (b) => (
          <>
            <div className="flex items-center gap-1.5 font-bold text-white">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>{formatDateDMY(b.date)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs mt-0.5">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span className="font-bold">
                {formatTimeSlotRange12(b.time, b.durationMinutes)} (
                {b.durationMinutes} min)
              </span>
            </div>
          </>
        ),
      },
      {
        key: "player",
        header: "Jugador / Contacto",
        cellClassName: "overflow-hidden",
        render: (b) => (
          <>
            <strong className="text-white block truncate">
              {b.bookedBy.nickname}
            </strong>
            <span className="flex items-center gap-1.5 text-zinc-400 text-xs font-bold mt-0.5">
              <Phone className="w-3.5 h-3.5 text-zinc-400" />
              {b.bookedBy.phone}
            </span>
            {b.bookedBy.email && (
              <span className="text-zinc-400 text-xs block truncate">
                {b.bookedBy.email}
              </span>
            )}
          </>
        ),
      },
      {
        key: "sessionAndLive",
        header: "Modalidad / Live",
        width: "11rem",
        render: (b) =>
          b.partnerName ? (
            <div className="inline-flex items-center gap-1 text-[11px] text-neon-cyan font-bold mt-1 mr-4">
              {b.sessionType === "Online match" ? (
                <Swords className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Users className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="relative">
                {b.partnerName}
                {b.streamFacebookLive && (
                  <span
                    className="absolute -top-2 -right-4 text-neon-cyan"
                    title="Facebook Live"
                  >
                    <Radio className="w-3.5 h-3.5" />
                  </span>
                )}
              </span>
            </div>
          ) : (
            b.streamFacebookLive && (
              <span
                className="inline-flex items-center gap-1 rounded text-neon-cyan text-xs"
                title="Facebook Live"
              >
                <Radio className="w-3.5 h-3.5" />
              </span>
            )
          ),
      },
      {
        key: "pin",
        header: "PIN Cliente",
        width: "7.5rem",
        render: (b) => (
          <span className="px-2 py-0.5 text-neon-yellow tracking-widest text-xl">
            {b.cancellationPin}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Acción",
        width: "5.5rem",
        align: "right",
        render: (b) => (
          <button
            type="button"
            onClick={() => onCancelBooking(b.id, b.bookedBy.nickname)}
            className="py-1 px-2.5 rounded-lg border border-red-500/50 bg-red-600 font-bold text-white transition-all text-xs uppercase inline-flex items-center gap-1.5 cursor-pointer"
            title="Cancelar turno directamente"
          >
            <CircleX className="w-4 h-4" />
          </button>
        ),
      },
    ],
    [onCancelBooking],
  );

  return (
    <div className="relative z-30 bg-surface-card/90 backdrop-blur-md border border-surface-border rounded-2xl space-y-4 text-xs shadow-xl">
      {/* Cabecera y Controles de Filtros */}
      <div className="p-4 sm:p-5 pb-0 space-y-3">
        <div className="flex flex-row justify-end gap-2">
          <div className="flex items-end gap-1.5 text-zinc-400 text-xs font-semibold">
            <Filter className="w-3.5 h-3.5 text-neon-pink" />
            <span>Filtros de Búsqueda</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Filtro por Máquina */}
          <div>
            <CustomSelect<"all" | MachineId>
              label="Máquina"
              labelClassName="block text-white font-bold mb-1"
              value={filterMachine}
              onChange={(machine) => {
                pagination.resetPage();
                onFilterMachineChange(machine);
              }}
              colorScheme="pink"
              options={[
                { value: "all", label: "Todas las Máquinas" },
                {
                  value: "machine-1",
                  label: "Phoenix 2 (Máquina 1)",
                  dotColor: "bg-neon-pink",
                },
                {
                  value: "machine-2",
                  label: "Phoenix 2 (Máquina 2)",
                  dotColor: "bg-neon-cyan",
                },
              ]}
            />
          </div>

          {/* Filtro por Fecha */}
          <div>
            <DatePickerCustom
              label="Fecha"
              labelClassName="block text-white font-bold mb-1"
              value={filterDate}
              onChange={(date) => {
                pagination.resetPage();
                onFilterDateChange(date);
              }}
              colorScheme="pink"
              placeholder="dd/mm/aaaa"
            />
          </div>

          {/* Buscador de Jugador */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-white font-bold mb-1">
              Buscar Jugador
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-3.5 h-3.5" />
              <input
                type="text"
                placeholder="Nickname, Teléfono..."
                value={searchTerm}
                onChange={(e) => {
                  pagination.resetPage();
                  onSearchTermChange(e.target.value);
                }}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-surface-elevated/80 border border-white/10 text-zinc-200 outline-none hover:border-white/25 focus:border-neon-pink transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tabla Reutilizable con Paginación */}
      <DataTable
        data={bookings}
        columns={columns}
        keyExtractor={(b) => b.id}
        maxHeightClassName="max-h-[300px]"
        minTableWidthClassName="min-w-[960px]"
        emptyMessage="No se encontraron reservaciones que coincidan con los criterios."
        pagination={pagination}
      />
    </div>
  );
};
