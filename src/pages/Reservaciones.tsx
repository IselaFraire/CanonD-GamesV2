import React, { useState } from "react";
import { FaCalendarCheck } from "react-icons/fa";
import { RulesCard } from "../features/rules";
import {
  MachineSelector,
  DurationSelector,
  Calendar,
  TimeSlotGrid,
  BookingSummary,
  BookingForm,
  ManageBookingModal,
} from "../features/booking";

export const Reservaciones: React.FC = () => {
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Botón de acceso directo para Consultar o Cancelar Reservación */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-zinc-950 via-black to-zinc-950 border border-[#ffe600]/30 shadow-[0_0_20px_rgba(255,230,0,0.1)]">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FaCalendarCheck className="text-[#ffe600]" />
            ¿Ya tienes un turno reservado?
          </h2>
          <p className="text-xs font-bold text-zinc-400 mt-0.5">
            Consulta o cancela tu reservación en cualquier momento usando tu
            teléfono y PIN de 4 dígitos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsManageModalOpen(true)}
          className="whitespace-nowrap px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider bg-[#ffe600]/10 hover:bg-[#ffe600] text-[#ffe600] hover:text-black border border-[#ffe600]/60 transition-all shadow-[0_0_10px_rgba(255,230,0,0.15)] active:scale-95 cursor-pointer"
        >
          Consultar / Cancelar reservación
        </button>
      </div>

      {/* Fila Fija en 2 Columnas de Información */}
      <div className="grid grid-cols-1 gap-6 items-start">
        <RulesCard />
      </div>

      {/* Paso 1: Selector de Máquina */}
      <h3 className="font-bold tracking-wide text-zinc-100 mb-2 flex items-center gap-2">
        <span className="w-6 h-6 rounded-full border bg-[#ffe600]/15 border-[#ffe600] text-[#ffe600] text-xs font-bold flex items-center justify-center">
          1
        </span>
        Selecciona tu máquina
      </h3>
      <div className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-6 relative">
        <MachineSelector />
      </div>

      {/* Calendario Reactivo, Selector de Duración y Cuadrícula de Horarios */}
      <section className="space-y-6">
        <DurationSelector />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5">
            <h3 className="font-bold tracking-wide text-zinc-100 mb-2 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full border bg-[#ffe600]/15 border-[#ffe600] text-[#ffe600] text-xs font-bold flex items-center justify-center">
                3
              </span>
              Selecciona la fecha
            </h3>
            <Calendar />
          </div>
          <div className="lg:col-span-7">
            <TimeSlotGrid />
          </div>
        </div>
      </section>

      <section className="mt-8 relative z-30">
        <h3 className="font-bold tracking-wide text-zinc-100 mb-2 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full border bg-[#ffe600]/15 border-[#ffe600] text-[#ffe600] text-xs font-bold flex items-center justify-center">
            5
          </span>
          Realizar la reservación
        </h3>
        <BookingForm />
      </section>

      {/* Paso 6: Detalle de la reservación hasta el momento */}
      <section className="mt-8 relative z-20">
        <h3 className="font-bold tracking-wide text-zinc-100 mb-2 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full border bg-[#ffe600]/15 border-[#ffe600] text-[#ffe600] text-xs font-bold flex items-center justify-center">
            6
          </span>
          Detalle de la reservación
        </h3>
        <BookingSummary />
      </section>

      {/* Modal de Consulta y Cancelación */}
      <ManageBookingModal
        isOpen={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
      />
    </div>
  );
};
