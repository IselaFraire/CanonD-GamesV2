import React from "react";
import { NavLink } from "react-router-dom";
import { LogOut, Shield } from "lucide-react";
import { useAuthStore } from "../../store/authStore";

export interface UserBadgeProps {
  /** Indica si se renderiza en la versión móvil (layout expandido) */
  isMobile?: boolean;
  /** Callback opcional al interactuar (ej. cerrar menú móvil) */
  onAction?: () => void;
}

export const UserBadge: React.FC<UserBadgeProps> = ({
  isMobile = false,
  onAction,
}) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    if (onAction) onAction();
  };

  if (!isAuthenticated || !user || !isAdmin || isMobile) {
    return null;
  }

  return (
    <div className="flex items-center gap-1.5 lg:gap-2 lg:pl-3 lg:border-l lg:border-white/10 shrink-0">
      <NavLink
        to="/admin"
        title="Panel de administración"
        className={({ isActive }) =>
          `hidden lg:flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg text-xs lg:text-sm font-bold border transition-all whitespace-nowrap ${
            isActive
              ? "bg-neon-yellow/15 border-neon-yellow text-neon-yellow shadow-[0_0_10px_rgba(255,230,0,0.3)]"
              : "bg-white/5 border-neon-yellow/35 text-neon-yellow hover:bg-neon-yellow/10 hover:border-neon-yellow"
          }`
        }
      >
        <Shield className="w-3.5 h-3.5 shrink-0" />
        <span className="xl:hidden">Admin</span>
        <span className="hidden xl:inline">Panel Admin</span>
      </NavLink>

      <button
        type="button"
        onClick={handleLogout}
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
        className="px-2.5 py-1.5 rounded-lg border border-red-500/30 bg-red-950/30 hover:bg-red-600/25 hover:border-red-500 text-red-400 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0"
      >
        <LogOut className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden xl:inline">Salir</span>
      </button>
    </div>
  );
};
