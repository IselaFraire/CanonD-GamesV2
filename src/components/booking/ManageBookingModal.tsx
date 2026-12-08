import React, { useState } from "react";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FaPhone,
  FaKey,
  FaTimes,
  FaSearch,
  FaTrashAlt,
  FaCalendarAlt,
  FaClock,
  FaGamepad,
} from "react-icons/fa";
import {
  cancelLookupSchema,
  type CancelLookupFormData,
} from "../../schemas/bookingSchema";
import { useBookingStore } from "../../store/bookingStore";
import { useUiStore } from "../../store/uiStore";
import type { BookingSlot } from "../../types";
import { formatDateDMY, canCancelBooking } from "../../utils/dateUtils";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";

interface ManageBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ManageBookingModal: React.FC<ManageBookingModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { getBookingsByPhoneAndPin, cancelBooking } = useBookingStore();
  const { requestConfirm, addToast } = useUiStore();

  const [foundBookings, setFoundBookings] = useState<BookingSlot[] | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Evita el scroll en la página de fondo en móviles cuando el modal está abierto
  useBodyScrollLock(isOpen);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
    reset,
  } = useForm<CancelLookupFormData>({
    resolver: zodResolver(cancelLookupSchema),
    defaultValues: {
      phone: "",
      pin: "",
    },
  });

  if (!isOpen) return null;

  const handleSearch = async (data: CancelLookupFormData) => {
    setFeedback(null);
    const results = await getBookingsByPhoneAndPin(data.phone, data.pin);
    setFoundBookings(results);
    setHasSearched(true);

    if (results.length === 0) {
      setFeedback({
        type: "error",
        message:
          "No se encontraron reservaciones activas con ese teléfono y PIN.",
      });
    }
  };

  const handleCancelReservation = async (bookingId: string) => {
    const targetBooking = foundBookings?.find((b) => b.id === bookingId);
    if (targetBooking && !canCancelBooking(targetBooking.date)) {
      setFeedback({
        type: "error",
        message:
          "El límite para cancelar es hasta un día antes. Las reservas para el mismo día no pueden ser canceladas.",
      });
      return;
    }

    const currentPin = getValues("pin");
    const confirmCancel = await requestConfirm({
      title: "Cancelar Reservación",
      message:
        "¿Estás seguro de que deseas cancelar esta reservación? El horario quedará disponible para otros jugadores de inmediato.",
      confirmLabel: "Sí, cancelar turno",
      cancelLabel: "Conservar turno",
      variant: "danger",
    });
    if (!confirmCancel) return;

    setCancellingId(bookingId);
    const result = await cancelBooking(bookingId, currentPin);

    if (result.success) {
      const successMessage =
        "La reservación ha sido cancelada exitosamente y el horario quedó liberado.";
      setFeedback({
        type: "success",
        message: successMessage,
      });
      addToast("success", successMessage);
      // Actualizar la lista en pantalla
      setFoundBookings((prev) =>
        prev ? prev.filter((b) => b.id !== bookingId) : [],
      );
    } else {
      setFeedback({
        type: "error",
        message: result.message,
      });
      addToast("error", result.message);
    }
    setCancellingId(null);
  };

  const handleClose = () => {
    setFoundBookings(null);
    setFeedback(null);
    setHasSearched(false);
    reset();
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overscroll-none">
      <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-[#09090b]/95 border border-neon-yellow/30 text-zinc-100 shadow-[0_0_35px_rgba(255,230,0,0.15)] overflow-hidden">
        {/* Glow decorativo */}
        <div className="absolute -top-10 -right-10 w-28 h-28 bg-[#ffe600] rounded-full blur-3xl pointer-events-none opacity-20" />

        {/* Encabezado */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-black/40">
          <div>
            <h3 className="text-lg font-bold uppercase text-zinc-100 flex items-center gap-2">
              Gestionar / Cancelar Reservación
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Cerrar modal"
          >
            <FaTimes />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-6 overscroll-contain">
          {/* Formulario de búsqueda */}
          <form onSubmit={handleSubmit(handleSearch)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs mb-1">
                  Teléfono / WhatsApp *
                </label>
                <div className="relative">
                  <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-xs" />
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="10 dígitos"
                    {...register("phone")}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-100 text-sm outline-none focus:border-[#ffe600] focus:ring-1 focus:ring-[#ffe600] transition-colors"
                  />
                </div>
                {errors.phone && (
                  <p className="text-xs text-rose-500 mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs mb-1">
                  PIN de Cancelación *
                </label>
                <div className="relative">
                  <FaKey className="absolute left-3 top-1/2 -translate-y-1/2 text-[#ffe600] text-xs" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="4 dígitos"
                    {...register("pin")}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-100 text-sm outline-none focus:border-[#ffe600] focus:ring-1 focus:ring-[#ffe600] transition-colors"
                  />
                </div>
                {errors.pin && (
                  <p className="text-xs text-rose-500 mt-1">
                    {errors.pin.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase bg-[#ffe600] hover:bg-[#ffe600]/90 text-black flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(255,230,0,0.3)] active:scale-[0.99] cursor-pointer"
            >
              <FaSearch />
              Buscar mis reservaciones
            </button>
          </form>

          {/* Feedback */}
          {feedback && (
            <div
              className={`p-3 rounded-lg border text-xs ${
                feedback.type === "success"
                  ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-200"
                  : "bg-rose-950/60 border-rose-500/50 text-rose-200"
              }`}
            >
              {feedback.message}
            </div>
          )}

          {/* Resultados de la búsqueda */}
          {hasSearched && foundBookings && foundBookings.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-xs uppercase">Reservaciones encontradas</h4>

              <div className="space-y-3">
                {foundBookings.map((b) => {
                  const isM1 = b.machineId === "machine-1";
                  const machineColor = isM1 ? "#ff2a75" : "#00e5ff";
                  const machineTitle = isM1
                    ? "Máquina 1 (Phoenix 2)"
                    : "Máquina 2 (Phoenix 2)";

                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <span className="font-bold text-white flex items-center gap-2">
                          <FaGamepad style={{ color: machineColor }} />
                          {machineTitle}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                          style={{
                            color: machineColor,
                            backgroundColor: `${machineColor}1a`,
                            border: `1px solid ${machineColor}4d`,
                          }}
                        >
                          {b.sessionType}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-zinc-300">
                        <div className="flex items-center gap-1.5">
                          <FaCalendarAlt className="text-zinc-500" />
                          <span>{formatDateDMY(b.date)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <FaClock className="text-zinc-500" />
                          <span>
                            {b.time} ({b.durationMinutes} min)
                          </span>
                        </div>
                      </div>

                      {b.partnerName && (
                        <div className="text-[11px] text-[#00e5ff] font-bold">
                          {b.sessionType === "Online match"
                            ? "⚔️ Rival:"
                            : "👥 Compañero:"}{" "}
                          {b.partnerName}
                        </div>
                      )}

                      <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-zinc-500">
                          Jugador:{" "}
                          <strong className="text-zinc-200">
                            {b.bookedBy.nickname}
                          </strong>
                        </span>

                        {(() => {
                          const isCancellable = canCancelBooking(b.date);
                          return (
                            <div className="flex items-center gap-2 self-end sm:self-auto">
                              {!isCancellable && (
                                <span className="text-[10px] text-amber-400 font-bold">
                                  No cancelable hoy
                                </span>
                              )}
                              <button
                                type="button"
                                disabled={
                                  !isCancellable || cancellingId === b.id
                                }
                                onClick={() => handleCancelReservation(b.id)}
                                title={
                                  !isCancellable
                                    ? "Solo se permite cancelar hasta un día antes"
                                    : "Cancelar esta reservación"
                                }
                                className={`py-1.5 px-3 rounded-lg border text-[11px] font-bold uppercase flex items-center gap-1.5 transition-all ${
                                  !isCancellable
                                    ? "border-zinc-700 bg-zinc-900/60 text-zinc-500 opacity-50 cursor-not-allowed"
                                    : "border-red-500/50 bg-red-950/40 text-red-200 hover:bg-red-600 hover:text-white cursor-pointer disabled:opacity-50"
                                }`}
                              >
                                <FaTrashAlt />
                                {cancellingId === b.id
                                  ? "Cancelando..."
                                  : "Cancelar Turno"}
                              </button>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
