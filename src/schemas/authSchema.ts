import { z } from "zod";

/**
 * Esquema de validación para inicio de sesión administrativo.
 * Admite tanto Nickname de administrador como correo electrónico.
 */
export const loginSchema = z.object({
  emailOrNickname: z
    .string()
    .min(3, "Ingresa al menos 3 caracteres (Usuario o Correo)")
    .max(80, "El identificador no puede exceder 80 caracteres"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
