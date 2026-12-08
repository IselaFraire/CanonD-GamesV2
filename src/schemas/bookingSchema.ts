import { z } from "zod";
import type { SessionType } from "../types";

export const sessionTypes: [SessionType, ...SessionType[]] = [
  "Online match",
  "Random liga",
  "Entrenamiento",
  "N/A",
];

export const bookingFormSchema = z
  .object({
    nickname: z
      .string()
      .trim()
      .min(2, "El nombre o nickname debe tener al menos 2 caracteres")
      .max(25, "El nombre o nickname no puede exceder 25 caracteres"),
    phone: z
      .string()
      .trim()
      .regex(
        /^\d{10}$/,
        "Ingresa un número de teléfono/WhatsApp válido de 10 dígitos",
      ),
    email: z
      .string()
      .trim()
      .email("Ingresa un correo electrónico válido")
      .optional()
      .or(z.literal("")),
    cancellationPin: z
      .string()
      .trim()
      .regex(
        /^\d{4}$/,
        "El PIN de cancelación debe ser exactamente de 4 dígitos numéricos",
      ),
    sessionType: z.enum(sessionTypes, {
      error: "Selecciona un tipo de sesión válido",
    }),
    allowVersus: z.boolean(),
    partnerName: z
      .string()
      .trim()
      .max(30, "El nombre no puede exceder 30 caracteres")
      .optional(),
    streamFacebookLive: z.boolean(),
  })
  .superRefine((data, ctx) => {
    // Si es Online match, el nombre del rival es obligatorio
    if (data.sessionType === "Online match") {
      if (!data.partnerName || data.partnerName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Ingresa el nombre del rival/oponente para el Online match (mínimo 2 caracteres)",
          path: ["partnerName"],
        });
      }
    }

    // Si se comparte máquina en Entrenamiento, Random liga o N/A, el nombre del compañero es obligatorio
    if (
      data.sessionType !== "Online match" &&
      data.allowVersus &&
      (!data.partnerName || data.partnerName.trim().length < 2)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Ingresa el nombre de la persona con la que compartirás la máquina (mínimo 2 caracteres)",
        path: ["partnerName"],
      });
    }
  });

export type BookingFormData = z.infer<typeof bookingFormSchema>;

export const cancelLookupSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Ingresa el número de 10 dígitos registrado"),
  pin: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "El PIN debe tener 4 dígitos"),
});

export type CancelLookupFormData = z.infer<typeof cancelLookupSchema>;
