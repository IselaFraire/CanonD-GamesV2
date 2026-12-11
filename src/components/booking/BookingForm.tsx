import React, { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Eye, EyeOff } from "lucide-react";
import {
  bookingFormSchema,
  type BookingFormData,
} from "../../schemas/bookingSchema";
import { useBookingStore } from "../../store/bookingStore";
import { useBookingFormLiveStore } from "../../store/bookingFormLiveStore";
import { useUiStore } from "../../store/uiStore";
import type { BookingSlot } from "../../types";
import {
  MIN_BOOKING_ADVANCE_HOURS,
  MIN_BOOKING_ADVANCE_MINUTES,
  SLOT_DURATION_MINUTES,
} from "../../config/scheduleConfig";
import {
  isDateWithinAllowedBookingWeek,
  isTimeSlotPast,
  isTimeSlotWithinAdvanceBuffer,
} from "../../utils/dateUtils";
import { ModalitySelector, type FriendlyModalityKey } from "./ModalitySelector";

const EMPTY_FORM: BookingFormData = {
  nickname: "",
  phone: "",
  email: "",
  cancellationPin: "",
  sessionType: "Entrenamiento",
  allowVersus: false,
  partnerName: "",
  streamFacebookLive: false,
};

export interface BookingFormProps {
  isHighlighted?: boolean;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  isHighlighted = false,
}) => {
  const {
    selectedMachine,
    selectedDate,
    selectedSlots,
    selectedDuration,
    addBooking,
  } = useBookingStore();
  const { setLiveFields, resetLiveFields, resetTrigger } =
    useBookingFormLiveStore();
  const { showLoader, hideLoader, addToast } = useUiStore();

  const [showPin, setShowPin] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: EMPTY_FORM,
  });

  useEffect(() => {
    if (resetTrigger > 0) reset(EMPTY_FORM);
  }, [resetTrigger, reset]);

  useEffect(
    () => () => useBookingFormLiveStore.getState().resetLiveFields(),
    [],
  );

  const watched = useWatch({ control });

  useEffect(() => {
    if (!watched) return;
    setLiveFields({
      nickname: watched.nickname || "",
      phone: watched.phone || "",
      email: watched.email || "",
      sessionType: watched.sessionType || "Entrenamiento",
      allowVersus: Boolean(watched.allowVersus),
      partnerName: watched.partnerName || "",
      streamFacebookLive: Boolean(watched.streamFacebookLive),
    });
  }, [watched, setLiveFields]);

  const isM1 = selectedMachine === "machine-1";
  const focusRing = isM1
    ? "focus:border-neon-pink focus:ring-1 focus:ring-neon-pink"
    : "focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan";

  const sessionType = watched?.sessionType ?? "Entrenamiento";
  const allowVersus = Boolean(watched?.allowVersus);
  const needsPartner = sessionType === "Online match" || allowVersus;
  const isFormComplete =
    (watched?.nickname?.trim().length ?? 0) >= 2 &&
    /^\d{10}$/.test(watched?.phone?.trim() ?? "") &&
    /^\d{4}$/.test(watched?.cancellationPin?.trim() ?? "") &&
    (!needsPartner || (watched?.partnerName?.trim().length ?? 0) >= 2);

  const handleModalityChange = (key: FriendlyModalityKey) => {
    if (key === "online") {
      setValue("sessionType", "Online match", { shouldValidate: true });
      setValue("allowVersus", true, { shouldValidate: true });
      setValue("streamFacebookLive", true, { shouldValidate: true });
    } else if (key === "league") {
      setValue("sessionType", "Random liga", { shouldValidate: true });
      setValue("allowVersus", false, { shouldValidate: true });
      setValue("partnerName", "");
    } else if (key === "companion") {
      setValue("sessionType", "Entrenamiento", { shouldValidate: true });
      setValue("allowVersus", true, { shouldValidate: true });
    } else {
      setValue("sessionType", "Entrenamiento", { shouldValidate: true });
      setValue("allowVersus", false, { shouldValidate: true });
      setValue("partnerName", "");
    }
  };

  const onSubmit = async (data: BookingFormData) => {
    if (selectedSlots.length === 0 || !selectedDate || isSubmitting) return;
    if (!isDateWithinAllowedBookingWeek(selectedDate)) {
      addToast(
        "warning",
        "Solo se permite reservar de lunes a sábado de la semana actual.",
      );
      return;
    }
    if (
      selectedSlots.some((s) =>
        isTimeSlotPast(selectedDate, s, SLOT_DURATION_MINUTES),
      )
    ) {
      addToast(
        "warning",
        "El horario elegido ya concluyó. Elige otro bloque disponible.",
      );
      return;
    }
    if (
      selectedSlots.some((s) =>
        isTimeSlotWithinAdvanceBuffer(
          selectedDate,
          s,
          MIN_BOOKING_ADVANCE_MINUTES,
        ),
      )
    ) {
      addToast(
        "warning",
        `Solo puedes reservar con al menos ${MIN_BOOKING_ADVANCE_HOURS} horas de anticipación. Elige un horario posterior.`,
      );
      return;
    }
    setIsSubmitting(true);
    showLoader(`APARTANDO TURNO // ${isM1 ? "Máquina 1" : "Máquina 2"}`);
    try {
      const sorted = [...selectedSlots].sort();
      const newBooking: BookingSlot = {
        id: crypto.randomUUID(),
        machineId: selectedMachine,
        date: selectedDate,
        time: sorted[0],
        durationMinutes: sorted.length * 30 || selectedDuration,
        bookedBy: {
          nickname: data.nickname.trim(),
          phone: data.phone.trim(),
          email: data.email?.trim() || undefined,
        },
        cancellationPin: data.cancellationPin.trim(),
        allowVersus:
          data.sessionType === "Online match"
            ? true
            : Boolean(data.allowVersus),
        partnerName: data.partnerName?.trim() || undefined,
        sessionType: data.sessionType,
        streamFacebookLive: data.streamFacebookLive,
        createdAt: new Date().toISOString(),
      };
      await addBooking(newBooking);
      reset(EMPTY_FORM);
      resetLiveFields();
      useBookingStore.getState().setLastConfirmedBooking(newBooking);
    } catch (err) {
      addToast(
        "error",
        err instanceof Error ? err.message : "No se pudo completar la reserva.",
      );
    } finally {
      setIsSubmitting(false);
      hideLoader();
    }
  };

  return (
    <section
      id="booking-step-5"
      className={`p-5 sm:p-6 rounded-2xl bg-surface-card/90 backdrop-blur-md border shadow-xl transition-all scroll-mt-24 ${
        isHighlighted
          ? "border-neon-yellow shadow-[0_0_22px_rgba(255,230,0,0.3)]"
          : "border-surface-border"
      }`}
    >
      <div className="flex items-center gap-2.5 mb-2.5">
        <span
          className={`w-7 h-7 rounded-full border text-xs font-black flex items-center justify-center shrink-0 ${
            isFormComplete
              ? "bg-neon-green/20 border-neon-green text-neon-green"
              : "bg-neon-yellow/15 border-neon-yellow text-neon-yellow"
          }`}
        >
          {isFormComplete ? <Check className="w-4 h-4" /> : "5"}
        </span>
        <h2 className="text-lg sm:text-xl font-black text-white">
          5. Tus datos para apartar
        </h2>
      </div>

      <form
        id="booking-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="b-nickname"
              className="block text-sm font-bold text-white mb-1"
            >
              Tu nombre o apodo *
            </label>
            <input
              id="b-nickname"
              type="text"
              placeholder="Ej. Carlos o CharliePump"
              {...register("nickname")}
              className={`w-full px-3.5 py-3 rounded-xl bg-surface-base/85 border border-white/20 placeholder:text-zinc-500 text-white text-base outline-none ${focusRing}`}
            />
            {errors.nickname && (
              <p className="text-xs text-rose-400 mt-1">
                {errors.nickname.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="b-phone"
              className="block text-sm font-bold text-white mb-1"
            >
              Tu WhatsApp / Celular (10 dígitos) *
            </label>
            <input
              id="b-phone"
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="b-pin"
              className="block text-sm font-bold text-white mb-0.5"
            >
              Inventa un PIN de 4 números *
            </label>

            <div className="relative">
              <input
                id="b-pin"
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                maxLength={4}
                placeholder="Ej. 1234"
                {...register("cancellationPin")}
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
            {errors.cancellationPin && (
              <p className="text-xs text-rose-400 mt-1">
                {errors.cancellationPin.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="b-email"
              className="block text-sm font-bold text-white mb-0.5"
            >
              Correo electrónico{" "}
              <span className="text-zinc-400 font-normal">(Opcional)</span>
            </label>

            <input
              id="b-email"
              type="email"
              placeholder="ejemplo@correo.com"
              {...register("email")}
              className={`w-full px-3.5 py-3 rounded-xl bg-surface-base/85 border border-white/20 placeholder:text-zinc-500 text-white text-base outline-none ${focusRing}`}
            />
            {errors.email && (
              <p className="text-xs text-rose-400 mt-1">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        <ModalitySelector
          isMachine1={isM1}
          sessionType={sessionType}
          allowVersus={allowVersus}
          streamFacebookLive={Boolean(watched?.streamFacebookLive)}
          onSelectModality={handleModalityChange}
          onToggleStream={(checked) => setValue("streamFacebookLive", checked)}
        />

        {needsPartner && (
          <div className="p-3.5 rounded-xl bg-surface-elevated/50 border border-white/15">
            <label
              htmlFor="b-partner"
              className="block text-sm font-bold text-white mb-1"
            >
              {sessionType === "Online match"
                ? "Nombre de tu rival / oponente *"
                : "Nombre de la persona con quien compartirás cabina *"}
            </label>
            <input
              id="b-partner"
              type="text"
              placeholder="Ej. Ana / RivalPump"
              {...register("partnerName")}
              className={`w-full px-3.5 py-3 rounded-xl bg-surface-base/85 border border-white/20 placeholder:text-zinc-500 text-white text-base outline-none ${focusRing}`}
            />
            {errors.partnerName && (
              <p className="text-xs text-rose-400 mt-1">
                {errors.partnerName.message}
              </p>
            )}
          </div>
        )}
      </form>
    </section>
  );
};
