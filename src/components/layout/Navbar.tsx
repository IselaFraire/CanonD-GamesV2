import React from "react";
import { NavLink } from "react-router-dom";
import { Clock, Search } from "lucide-react";
import { UserBadge } from "../../features/auth";
import logoImg from "../../assets/canon-dGames.png";

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full bg-surface-base/90 backdrop-blur-md border-b border-surface-border transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Marca completa visible tanto en móvil/tablet como en escritorio */}
        <NavLink
          to="/"
          className="flex items-center gap-2 shrink-0 group"
        >
          <img
            src={logoImg}
            alt="Canon-D Games Logo"
            className="w-9 h-9 sm:w-10 sm:h-10 group-hover:scale-105 transition-transform"
          />
          <span className="font-heading text-base sm:text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan">
            Canon-D GAMES
          </span>
        </NavLink>

        {/* Controles derechos: Navegación horizontal solo en Escritorio (lg: en adelante) + Badge Admin si hay sesión */}
        <div className="flex items-center gap-2.5 lg:gap-4 min-w-0">
          <nav
            aria-label="Navegación principal escritorio"
            className="hidden lg:flex items-center gap-2"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-neon-cyan/15 border border-neon-cyan text-white shadow-[0_0_10px_rgba(0,229,255,0.3)]"
                    : "bg-white/5 border border-transparent text-zinc-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              Inicio
            </NavLink>

            <NavLink
              to="/horarios"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? "bg-neon-cyan/15 border border-neon-cyan text-neon-cyan shadow-[0_0_10px_rgba(0,229,255,0.3)]"
                    : "bg-white/5 border border-transparent text-zinc-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Horarios</span>
            </NavLink>

            <NavLink
              to="/reservaciones"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-neon-pink/15 border border-neon-pink text-white shadow-[0_0_10px_rgba(255,42,119,0.35)]"
                    : "bg-white/5 border border-transparent text-zinc-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              Reservar
            </NavLink>

            <NavLink
              to="/mi-turno"
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? "bg-transparent border border-neon-yellow text-white shadow-[0_0_10px_rgba(255,230,0,0.35)]"
                    : "bg-white/5 border border-transparent text-zinc-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Mi Turno</span>
            </NavLink>
          </nav>

          <UserBadge />
        </div>
      </div>
    </header>
  );
};
