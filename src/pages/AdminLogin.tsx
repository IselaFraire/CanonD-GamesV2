import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FaUserShield,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaTerminal,
  FaGamepad,
} from "react-icons/fa";
import { FiAlertCircle, FiLoader } from "react-icons/fi";
import { loginSchema, type LoginFormValues, useAuthStore } from "../features/auth";
import { useUiStore } from "../store/uiStore";

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const { login, isLoading, authError, clearError, isAuthenticated, isAdmin } =
    useAuthStore();
  const { showLoader, hideLoader } = useUiStore();

  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname ||
    "/admin";

  // Si ya está autenticado como admin, redirigir directo
  React.useEffect(() => {
    if (isAuthenticated && isAdmin) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate, from]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      emailOrNickname: "",
      password: "",
    },
  });

  const handleFillAdmin = () => {
    setValue("emailOrNickname", "admin@canondgames.mx", {
      shouldValidate: true,
    });
    setValue("password", "admin123", { shouldValidate: true });
    clearError();
  };

  const onSubmit = async (values: LoginFormValues) => {
    if (isLoading) return;
    clearError();
    showLoader("VALIDANDO ACCESO ADMINISTRATIVO...");

    try {
      const success = await login(values);
      if (success) {
        navigate(from, { replace: true });
      }
    } finally {
      hideLoader();
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Glow Cyberpunk de fondo */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-neon-pink/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-neon-yellow/10 rounded-full blur-[90px] pointer-events-none" />

      <div className="relative w-full max-w-md p-6 sm:p-8 rounded-2xl bg-surface-card/90 backdrop-blur-xl border border-neon-pink/40 shadow-[0_0_40px_rgba(255,42,119,0.25)] space-y-6">
        {/* Cabecera Terminal */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-xl border border-neon-pink/60 bg-neon-pink/10 flex items-center justify-center text-neon-pink shadow-[0_0_15px_rgba(255,42,119,0.4)]">
            <FaTerminal className="text-2xl" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-wider text-white">
            Terminal <span className="text-neon-pink">Admin</span>
          </h1>
          <p className="text-xs font-mono text-zinc-400">
            Control de Reservas y Gestión de Cabinas Pump It Up
          </p>
        </div>

        {/* Error general */}
        {authError && (
          <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs font-mono flex items-start gap-2 animate-shake">
            <FiAlertCircle className="w-4 h-4 text-neon-pink shrink-0 mt-0.5" />
            <div>
              <strong className="block text-neon-pink uppercase">
                Fallo de Autenticación
              </strong>
              <span>{authError}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Identificador */}
          <div className="space-y-1">
            <label
              htmlFor="admin-email"
              className="block text-xs font-mono uppercase tracking-wider text-zinc-300"
            >
              Usuario o Correo Administrativo
            </label>
            <div className="relative">
              <FaUserShield className="absolute left-3 top-1/2 -translate-y-1/2 text-neon-pink text-sm" />
              <input
                id="admin-email"
                type="text"
                autoComplete="username"
                placeholder="admin@canondgames.mx"
                disabled={isLoading}
                {...register("emailOrNickname")}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-surface-elevated/75 border border-white/15 focus:border-neon-pink focus:ring-1 focus:ring-neon-pink text-white font-mono text-sm outline-none transition-all placeholder:text-zinc-500 disabled:opacity-50"
              />
            </div>
            {errors.emailOrNickname && (
              <p className="text-[11px] font-mono text-amber-300 mt-1">
                {errors.emailOrNickname.message}
              </p>
            )}
          </div>

          {/* Contraseña */}
          <div className="space-y-1">
            <label
              htmlFor="admin-pwd"
              className="block text-xs font-mono uppercase tracking-wider text-zinc-300"
            >
              Contraseña
            </label>
            <div className="relative">
              <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-neon-pink text-sm" />
              <input
                id="admin-pwd"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                disabled={isLoading}
                {...register("password")}
                className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-surface-elevated/75 border border-white/15 focus:border-neon-pink focus:ring-1 focus:ring-neon-pink text-white font-mono text-sm outline-none transition-all placeholder:text-zinc-500 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] font-mono text-amber-300 mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Botón de Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl font-mono font-bold uppercase tracking-wider text-xs transition-all duration-300 flex items-center justify-center gap-2 bg-neon-pink-cta hover:bg-neon-pink text-white shadow-[0_0_20px_rgba(255,42,119,0.4)] hover:shadow-[0_0_25px_rgba(255,42,119,0.7)] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <FiLoader className="w-4 h-4 animate-spin" />
                <span>Verificando Administrador...</span>
              </>
            ) : (
              <span>[ ACCEDER AL PANEL ]</span>
            )}
          </button>
        </form>

        {/* Acceso Rápido para Pruebas Mock (Solo en Desarrollo) */}
        {import.meta.env.DEV === true && (
          <div className="pt-4 border-t border-white/10 space-y-2">
            <p className="text-[11px] font-mono text-zinc-400 text-center uppercase tracking-wider">
              Credenciales de acceso rápido (MOCK):
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleFillAdmin}
                className="w-full py-2 px-3 rounded-lg bg-white/5 hover:bg-neon-pink/20 border border-white/10 hover:border-neon-pink/50 text-zinc-300 hover:text-white text-xs font-mono transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaGamepad className="text-neon-pink" />
                Acceso Rápido Administrador (admin123)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
