import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Search,
} from "lucide-react";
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
  const { selectedMachine, getBookingsByPhoneAndPin, cancelBooking } =
    useBookingStore();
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
    control,
    formState: { errors },
  } = useForm<CancelLookupFormData>({
    resolver: zodResolver(cancelLookupSchema),
    defaultValues: { phone: "", pin: "" },
  });

  const watched = useWatch({ control });
  const isM1 = selectedMachine === "machine-1";
  const focusRing = isM1
    ? "focus:border-neon-pink focus:ring-1 focus:ring-neon-pink"
    : "focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan";
  const isFormComplete =
    /^\d{10}$/.test(watched?.phone?.trim() ?? "") &&
    /^\d{4}$/.test(watched?.pin?.trim() ?? "");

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
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Mismo contenedor, jerarquía y campos que "5. Tus datos para apartar" en Reservar */}
        <section className="p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-xl transition-all">
          <div className="flex items-center gap-2.5 mb-1.5">
            <span
              className={`w-7 h-7 rounded-full border text-xs font-black flex items-center justify-center shrink-0 ${
                isFormComplete
                  ? "bg-neon-green/20 border-neon-green text-neon-green"
                  : "bg-neon-yellow/15 border-neon-yellow text-neon-yellow"
              }`}
            >
              {isFormComplete ? (
                <Check className="w-4 h-4" />
              ) : (
                <Search className="w-3.5 h-3.5" />
              )}
            </span>
            <h1 className="text-lg sm:text-xl font-black text-white">
              Consultar o cancelar mi turno
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-zinc-300 mb-4 leading-relaxed">
            Escribe el WhatsApp/celular y el PIN de 4 números que inventaste al
            hacer tu reservación.
          </p>

          <form onSubmit={handleSubmit(onSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
                  className={`w-full px-3.5 py-3 rounded-xl bg-surface-base/85 border border-white/20 placeholder:text-zinc-500 text-white text-base outline-none ${focusRing}`}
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
                    className={`w-full pl-3.5 pr-24 py-3 rounded-xl bg-surface-base/85 border border-white/20 placeholder:text-zinc-500 text-white text-base outline-none ${focusRing}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-surface-elevated/90 border border-white/15 text-xs font-bold text-zinc-200 hover:text-white flex items-center gap-1 cursor-pointer"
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
              <button
                type="submit"
                className="btn-theme-cta w-auto px-5 py-2.5 rounded-xl hover:brightness-110 font-black text-xs sm:text-sm whitespace-nowrap active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Buscar Turno</span>
              </button>
            </div>
          </form>
        </section>

        {feedback && (
          <div
            className={`p-4 rounded-2xl bg-surface-card/90 backdrop-blur-md border shadow-lg text-xs sm:text-sm font-semibold flex items-center gap-2.5 ${
              feedback.type === "success"
                ? "border-neon-green/45 text-zinc-100"
                : "border-neon-pink/45 text-zinc-100"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-neon-green shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-neon-pink shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {hasSearched && foundBookings && foundBookings.length > 0 && (
          <section className="p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border border-surface-border shadow-xl space-y-4">
            <h2 className="text-base sm:text-lg font-black text-white pb-2.5 border-b border-white/10">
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
