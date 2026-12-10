import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Search } from "lucide-react";
import {
  cancelLookupSchema,
  type CancelLookupFormData,
} from "../schemas/bookingSchema";
import { useBookingStore } from "../store/bookingStore";
import { useUiStore } from "../store/uiStore";
import type { BookingSlot } from "../types";
import { canCancelBooking } from "../utils/dateUtils";
import { BookingResultCard } from "../features/booking";

export const MiTurno: React.FC = () => {
  const { getBookingsByPhoneAndPin, cancelBooking } = useBookingStore();
  const { requestConfirm, addToast } = useUiStore();

  const [showPin, setShowPin] = useState(true);
  const [foundBookings, setFoundBookings] = useState<BookingSlot[] | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<CancelLookupFormData>({
    resolver: zodResolver(cancelLookupSchema),
    defaultValues: { phone: "", pin: "" },
  });

  const onSearch = async (data: CancelLookupFormData) => {
    setFeedback(null);
    const results = await getBookingsByPhoneAndPin(data.phone, data.pin);
    setFoundBookings(results);
    setHasSearched(true);

    if (results.length === 0) {
      setFeedback({
        type: "error",
        message:
          "No encontramos reservaciones activas con ese número de celular y PIN.",
      });
    }
  };

  const handleCancel = async (bookingId: string) => {
    const target = foundBookings?.find((b) => b.id === bookingId);
    if (target && !canCancelBooking(target.date)) {
      setFeedback({
        type: "error",
        message:
          "El límite para cancelar es hasta 1 día antes. Las reservas para el mismo día no pueden cancelarse.",
      });
      return;
    }

    const confirmed = await requestConfirm({
      title: "Cancelar Reservación",
      message:
        "¿Seguro que deseas cancelar este turno? La cabina quedará libre de inmediato para otros jugadores.",
      confirmLabel: "Sí, cancelar turno",
      cancelLabel: "Conservar turno",
      variant: "danger",
    });
    if (!confirmed) return;

    setCancellingId(bookingId);
    const result = await cancelBooking(bookingId, getValues("pin"));
    if (result.success) {
      const msg = "Tu reservación fue cancelada y el horario quedó liberado.";
      setFeedback({ type: "success", message: msg });
      addToast("success", msg);
      setFoundBookings((prev) =>
        prev ? prev.filter((b) => b.id !== bookingId) : [],
      );
    } else {
      setFeedback({ type: "error", message: result.message });
      addToast("error", result.message);
    }
    setCancellingId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Mismo estilo visual del contenedor de Horarios Reservados y Disponibles */}
        <section className="p-4 sm:p-5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/10 space-y-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Consultar o cancelar mi turno
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5 leading-relaxed">
              Escribe el WhatsApp/celular y el PIN de 4 números que inventaste
              al hacer tu reservación.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="mt-phone"
                  className="block text-sm font-bold text-white mb-1"
                >
                  Tu WhatsApp / Celular (10 dígitos) *
                </label>
                <input
                  id="mt-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Ej. 4921234567"
                  {...register("phone")}
                  className="w-full px-3.5 py-3 rounded-xl bg-black/70 border border-white/20 text-white text-base outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
                />
                {errors.phone && (
                  <p className="text-xs text-rose-400 mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mt-pin"
                  className="block text-sm font-bold text-white mb-1"
                >
                  Tu PIN de 4 números *
                </label>
                <div className="relative">
                  <input
                    id="mt-pin"
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="Ej. 1234"
                    {...register("pin")}
                    className="w-full pl-3.5 pr-24 py-3 rounded-xl bg-black/70 border border-white/20 text-white text-base outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-bold text-zinc-200 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    {showPin ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{showPin ? "Ocultar" : "Ver"}</span>
                  </button>
                </div>
                {errors.pin && (
                  <p className="text-xs text-rose-400 mt-1">
                    {errors.pin.message}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2.5 border-t border-white/10 flex items-center justify-end">
              {/* Mismo ancho compacto del botón Confirmar Turno de Reservaciones */}
              <button
                type="submit"
                className="w-auto px-5 py-2 rounded-xl bg-neon-cyan hover:brightness-110 text-black font-black text-xs sm:text-sm whitespace-nowrap shadow-[0_0_18px_rgba(0,229,255,0.35)] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Buscar Turno</span>
              </button>
            </div>
          </form>
        </section>

        {feedback && (
          <div
            className={`p-4 rounded-xl border backdrop-blur-md text-xs sm:text-sm font-medium ${
              feedback.type === "success"
                ? "bg-emerald-950/85 border-emerald-500/50 text-emerald-200"
                : "bg-rose-950/85 border-rose-500/50 text-rose-200"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Contenedor con fondo negro oscuro para que las reservas consultadas no se pierdan */}
        {hasSearched && foundBookings && foundBookings.length > 0 && (
          <section className="p-4 sm:p-5 rounded-2xl bg-black/85 backdrop-blur-md border border-white/10 shadow-2xl space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white pb-2.5 border-b border-white/10">
              Tus reservaciones activas ({foundBookings.length})
            </h2>
            <div className="space-y-3.5">
              {foundBookings.map((booking) => (
                <BookingResultCard
                  key={booking.id}
                  booking={booking}
                  isCancelling={cancellingId === booking.id}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
