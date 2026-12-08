import React, { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FaUser,
  FaPhone,
  FaKey,
  FaEnvelope,
  FaCheck,
  FaUserFriends,
} from "react-icons/fa";
import { CustomSelect } from "../ui/CustomSelect";
import { bookingFormSchema, sessionTypes } from "../../schemas/bookingSchema";
import type { BookingFormData } from "../../schemas/bookingSchema";
import { useBookingStore } from "../../store/bookingStore";
import { useBookingFormLiveStore } from "../../store/bookingFormLiveStore";
import { useUiStore } from "../../store/uiStore";
import type { BookingSlot, SessionType } from "../../types";
import { SLOT_DURATION_MINUTES } from "../../config/scheduleConfig";
import {
  isDateWithinAllowedBookingWeek,
  isTimeSlotPast,
} from "../../utils/dateUtils";

const EMPTY_BOOKING_FORM: BookingFormData = {
  nickname: "",
  phone: "",
  email: "",
  cancellationPin: "",
  sessionType: "Entrenamiento",
  allowVersus: false,
  partnerName: "",
  streamFacebookLive: false,
};

export const BookingForm: React.FC = () => {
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

  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: EMPTY_BOOKING_FORM,
  });

  // Limpiar los inputs del formulario cuando se dispare un reinicio desde BookingSummary
  useEffect(() => {
    if (resetTrigger > 0) {
      reset(EMPTY_BOOKING_FORM);
    }
  }, [resetTrigger, reset]);

  // Limpiar previsualización al desmontar la vista
  useEffect(() => {
    return () => {
      useBookingFormLiveStore.getState().resetLiveFields();
    };
  }, []);

  const watchedValues = useWatch({ control });

  // Sincronizar en tiempo real los valores de previsualización con BookingSummary sin bucles
  useEffect(() => {
    if (!watchedValues) return;
    setLiveFields({
      nickname: watchedValues.nickname || "",
      phone: watchedValues.phone || "",
      email: watchedValues.email || "",
      sessionType: watchedValues.sessionType || "Entrenamiento",
      allowVersus: Boolean(watchedValues.allowVersus),
      partnerName: watchedValues.partnerName || "",
      streamFacebookLive: Boolean(watchedValues.streamFacebookLive),
    });
  }, [watchedValues, setLiveFields]);

  const isM1 = selectedMachine === "machine-1";
  const themeColorClass = isM1
    ? "focus:ring-[#ff2a75] focus:border-[#ff2a75]"
    : "focus:ring-[#00e5ff] focus:border-[#00e5ff]";

  const currentSessionType = watchedValues?.sessionType ?? "Entrenamiento";
  const isStreamChecked = Boolean(watchedValues?.streamFacebookLive);

  const hasSlots = selectedSlots.length > 0;

  const onSubmit = async (data: BookingFormData) => {
    if (!hasSlots || !selectedDate || isLoading) return;

    // Validación de regla de negocio: solo semana en curso y domingos inhabilitados
    if (!isDateWithinAllowedBookingWeek(selectedDate)) {
      addToast(
        "warning",
        "Por regla del sistema, las reservaciones solo pueden realizarse dentro de la semana en curso (Lunes a Sábado). Los domingos y semanas posteriores permanecen inhabilitados.",
      );
      return;
    }

    if (
      selectedSlots.some((slot) =>
        isTimeSlotPast(selectedDate, slot, SLOT_DURATION_MINUTES),
      )
    ) {
      addToast(
        "warning",
        "Uno o más de los bloques horarios seleccionados ya finalizaron. Por favor elige un horario vigente.",
      );
      return;
    }

    setIsLoading(true);
    const machineName = isM1
      ? "Phoenix 2 (Máquina 1)"
      : "Phoenix 2 (Máquina 2)";
    showLoader(`APARTANDO TURNO // ${machineName}`);

    const sortedSlots = [...selectedSlots].sort();
    const startTime = sortedSlots[0];
    const duration = selectedSlots.length * 30; // 30 min por bloque seleccionado

    try {
      const newBooking: BookingSlot = {
        id: crypto.randomUUID(),
        machineId: selectedMachine,
        date: selectedDate,
        time: startTime,
        durationMinutes: duration > 0 ? duration : selectedDuration,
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

      // Limpiar inmediatamente los campos del formulario y del resumen en vivo
      reset(EMPTY_BOOKING_FORM);
      resetLiveFields();

      useBookingStore.getState().setLastConfirmedBooking(newBooking);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo completar la reservación. Intenta nuevamente.";
      addToast("error", message);
    } finally {
      setIsLoading(false);
      hideLoader();
    }
  };

  const isOnlineMatch = currentSessionType === "Online match";
  const isVersusChecked = Boolean(watchedValues?.allowVersus);

  return (
    <div className="w-full space-y-6 relative z-30">
      <form
        id="booking-form"
        onSubmit={handleSubmit(onSubmit)}
        className="p-6 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 space-y-6"
      >
        {/* Datos de Contacto y Seguridad del Jugador */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Nickname */}
            <div>
              <label
                htmlFor="booking-nickname"
                className="block text-xs font-bold text-white mb-1"
              >
                Nombre / Nickname *
              </label>
              <div className="relative">
                <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  id="booking-nickname"
                  type="text"
                  placeholder="Ej. FEEMT_Master"
                  {...register("nickname")}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-400 text-xs outline-none transition-colors ${themeColorClass}`}
                />
              </div>
              {errors.nickname && (
                <p className="text-xs text-rose-500 mt-1">
                  {errors.nickname.message}
                </p>
              )}
            </div>

            {/* Teléfono / WhatsApp */}
            <div>
              <label
                htmlFor="booking-phone"
                className="block text-xs font-bold text-white mb-1"
              >
                Teléfono / WhatsApp (10 dígitos) *
              </label>
              <div className="relative">
                <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  id="booking-phone"
                  type="tel"
                  maxLength={10}
                  placeholder="Ej. 5512345678"
                  {...register("phone")}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-400 text-xs outline-none transition-colors ${themeColorClass}`}
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-rose-500 mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Email Opcional */}
            <div>
              <label
                htmlFor="booking-email"
                className="block text-xs font-bold text-white mb-1"
              >
                Correo Electrónico{" "}
                <span className="text-zinc-500">(Opcional)</span>
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  id="booking-email"
                  type="email"
                  placeholder="ejemplo@correo.com"
                  {...register("email")}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-400 text-xs outline-none transition-colors ${themeColorClass}`}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* PIN de Cancelación */}
            <div>
              <label
                htmlFor="booking-pin"
                className="block text-xs font-bold text-white mb-1"
              >
                PIN Cancelación (4 dígitos) *
              </label>
              <div className="relative">
                <FaKey className="absolute left-3 top-1/2 -translate-y-1/2 text-neon-yellow text-xs" />
                <input
                  id="booking-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="****"
                  {...register("cancellationPin")}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-400 text-xs outline-none transition-colors ${themeColorClass}`}
                />
              </div>
              {errors.cancellationPin && (
                <p className="text-xs text-rose-500 mt-1">
                  {errors.cancellationPin.message}
                </p>
              )}
            </div>
          </div>
          <p className="text-zinc-400 text-xs mt-2">
            Nota: Este PIN te permitirá consultar o cancelar tu reserva en
            cualquier momento sin crear contraseñas.
          </p>
        </div>

        {/* Configuración de Sesión y Transmisión: 2 Columnas en escritorio, 1 Columna en móvil */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-white/10 ">
          {/* Columna 1: Tipo de Sesión, Permitir compartir y Nombre del rival / compañero */}
          <div className="pt-4 bg-black/50 space-y-4">
            {/* Select de Tipo de Sesión Custom */}
            <div className="relative z-50">
              <CustomSelect<SessionType>
                label="Tipo de Sesión"
                labelClassName="block text-xs font-bold text-white mb-2"
                value={currentSessionType}
                onChange={(val) => {
                  setValue("sessionType", val, {
                    shouldValidate: true,
                  });
                  if (val === "Online match") {
                    setValue("streamFacebookLive", true, {
                      shouldValidate: true,
                    });
                    setValue("allowVersus", true, { shouldValidate: true });
                  }
                }}
                colorScheme={isM1 ? "pink" : "cyan"}
                options={sessionTypes.map((type) => ({
                  value: type,
                  label: type,
                }))}
                placeholder="Selecciona tipo de sesión"
                error={errors.sessionType?.message}
              />
            </div>

            {/* Caso 1: Online Match */}
            {isOnlineMatch && (
              <div className="space-y-3 pt-2 border-t border-white/5 animate-fade-in">
                <div>
                  <label
                    htmlFor="booking-partnerName"
                    className="block text-xs font-bold text-white mb-1"
                  >
                    Nombre del rival / oponente *
                  </label>
                  <div className="relative">
                    <FaUserFriends className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                    <input
                      id="booking-partnerName"
                      type="text"
                      placeholder="Ej. Rival_PUMP99"
                      {...register("partnerName")}
                      className={`w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-100 text-xs outline-none transition-colors ${themeColorClass}`}
                    />
                  </div>
                  {errors.partnerName && (
                    <p className="text-xs text-rose-500 mt-1">
                      {errors.partnerName.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Caso 2: Entrenamiento, Random liga o N/A */}
            {!isOnlineMatch && (
              <div className="space-y-4 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Permitir compartir máquina
                    </span>
                    <span className="text-xs text-zinc-400">
                      Habilita el segundo tapete para jugar en pareja o versus
                      casual durante tu sesión.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextVal = !isVersusChecked;
                      setValue("allowVersus", nextVal, {
                        shouldValidate: true,
                      });
                      if (!nextVal) {
                        setValue("partnerName", "");
                      }
                    }}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isVersusChecked
                        ? isM1
                          ? "bg-[#ff2a75]"
                          : "bg-[#00e5ff]"
                        : "bg-slate-800"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isVersusChecked ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Si se activa compartir máquina, solicitar el nombre de la persona */}
                {isVersusChecked && (
                  <div className="pt-3 border-t border-white/10 animate-fade-in">
                    <label
                      htmlFor="booking-partnerName"
                      className="block text-xs font-bold text-white mb-1"
                    >
                      Nombre de la persona con la que compartirás la máquina *
                    </label>
                    <div className="relative">
                      <FaUserFriends className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                      <input
                        id="booking-partnerName"
                        type="text"
                        placeholder="Ej. JuanitoPump / Amigo"
                        {...register("partnerName")}
                        className={`w-full pl-9 pr-3 py-2.5 rounded-lg bg-black/60 border border-white/10 text-zinc-100 text-xs outline-none transition-colors ${themeColorClass}`}
                      />
                    </div>
                    {errors.partnerName && (
                      <p className="text-xs text-rose-500 mt-1">
                        {errors.partnerName.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Columna 2: Checkbox Transmisión en vivo por Facebook */}
          <div className="pt-4 sm:pl-4 bg-black/50 flex flex-col justify-start">
            <span className="block text-xs font-bold text-white mb-2">
              Transmisión en Vivo
            </span>
            <label className="group relative flex items-center gap-4 w-full p-2 rounded-lg border border-white/5 bg-black/30 hover:bg-black/50 transition-all duration-300 select-none cursor-pointer">
              <input
                type="checkbox"
                {...register("streamFacebookLive")}
                className="sr-only"
              />

              {/* Caja del Checkbox personalizada con Glow (lado izquierdo) */}
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all duration-200 shrink-0 ${
                  isStreamChecked
                    ? isM1
                      ? "bg-[#ff2a75] border-[#ff2a75] text-white shadow-[0_0_10px_#ff2a75]"
                      : "bg-[#00e5ff] border-[#00e5ff] text-black shadow-[0_0_10px_#00e5ff]"
                    : "border-white/20 bg-black/50 group-hover:border-white/40"
                }`}
              >
                <FaCheck
                  className={`text-[10px] transition-transform duration-200 ${
                    isStreamChecked ? "scale-100" : "scale-0 opacity-0"
                  }`}
                />
              </div>

              {/* Textos descriptivos */}
              <div className="flex flex-col">
                <span
                  className={`block text-xs font-bold transition-colors ${
                    isStreamChecked
                      ? isM1
                        ? "text-[#ff2a75]"
                        : "text-[#00e5ff]"
                      : "text-white"
                  }`}
                >
                  Transmisión en vivo por Facebook
                </span>
                <span className="text-zinc-400 text-[11px] leading-tight">
                  Streaming automático en la fanpage oficial
                </span>
              </div>
            </label>
          </div>
        </div>
      </form>
    </div>
  );
};
