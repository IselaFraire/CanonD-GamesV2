import React from "react";
import { NavLink } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";
import { useAuthStore } from "../../store/authStore";

interface UserBadgeProps {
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

  // Si no está autenticado o no es admin, no se muestra ningún botón/enlace de login o admin
  if (!isAuthenticated || !user || !isAdmin) {
    return null;
  }

  if (isMobile) {
    return null;
  }

  return (
    <div className="flex items-center gap-2.5 pl-3 border-l border-white/10">
      {/* Botón / Chip hacia Panel de Admin en Desktop */}
      <NavLink
        to="/admin"
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-black/60 transition-all group"
      >
        {/* <div className="w-8 h-8 rounded-full border border-neon-pink/50 bg-neon-pink/15 flex items-center justify-center text-xs font-bold text-neon-pink shrink-0 shadow-[0_0_8px_rgba(255,42,119,0.3)]">
          <FaUserShield className="w-4 h-4" />
        </div> */}

        <div className="text-left leading-tight pr-1">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold uppercase text-neon-yellow tracking-tight truncate">
              {/* {user.nickname} */}Panel de administración
            </span>
          </div>
        </div>
      </NavLink>

      {/* Botón Salir */}
      <button
        type="button"
        onClick={handleLogout}
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
        className="font-bold  text-red-400 hover:text-white flex items-center justify-center transition-all cursor-pointer hover:border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.2)] active:scale-95"
      >
        <FaSignOutAlt className="w-4 h-4" />
      </button>
    </div>
  );
};
