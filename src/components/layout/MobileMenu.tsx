import React from "react";
import { NavLink } from "react-router-dom";
import { LogOut, Shield } from "lucide-react";

export interface MobileMenuProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  isAuthenticated,
  isAdmin,
  onClose,
  onLogout,
}) => {
  return (
    <div className="md:hidden border-b border-white/10 bg-black/95 backdrop-blur-xl px-4 py-5 space-y-4 animate-fade-in shadow-2xl">
      <nav className="flex flex-col space-y-2">
        {isAuthenticated && isAdmin && (
          <NavLink
            to="/admin"
            onClick={onClose}
            className={({ isActive }) =>
              `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center gap-2 ${
                isActive
                  ? "bg-neon-yellow/15 text-neon-yellow border border-neon-yellow/40 shadow-[0_0_12px_rgba(255,230,0,0.3)]"
                  : "text-neon-yellow/90 hover:bg-neon-yellow/10 hover:text-neon-yellow"
              }`
            }
          >
            <Shield className="w-4 h-4 shrink-0" />
            <span>Panel de administración</span>
          </NavLink>
        )}

        <NavLink
          to="/"
          end
          onClick={onClose}
          className={({ isActive }) =>
            `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center justify-between ${
              isActive
                ? "bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/40 shadow-[0_0_12px_rgba(0,229,255,0.3)]"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <span>Inicio</span>
        </NavLink>

        <NavLink
          to="/horarios"
          onClick={onClose}
          className={({ isActive }) =>
            `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center justify-between ${
              isActive
                ? "bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/40 shadow-[0_0_12px_rgba(0,229,255,0.3)]"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <span>Horarios</span>
        </NavLink>

        <NavLink
          to="/reservaciones"
          onClick={onClose}
          className={({ isActive }) =>
            `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center justify-between ${
              isActive
                ? "bg-neon-pink/15 text-neon-pink border border-neon-pink/40 shadow-[0_0_12px_rgba(255,42,119,0.3)]"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <span>Reservar</span>
        </NavLink>

        <NavLink
          to="/mi-turno"
          onClick={onClose}
          className={({ isActive }) =>
            `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center justify-between ${
              isActive
                ? "bg-transparent text-white border border-neon-yellow shadow-[0_0_12px_rgba(255,230,0,0.3)]"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <span>Mi Turno</span>
        </NavLink>

        {isAuthenticated && isAdmin && (
          <button
            type="button"
            onClick={onLogout}
            className="w-full px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold text-red-400 hover:text-white hover:bg-red-950/40 hover:border-red-500/50 transition-all duration-200 flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Cerrar sesión</span>
          </button>
        )}
      </nav>
    </div>
  );
};
