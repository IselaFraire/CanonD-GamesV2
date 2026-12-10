import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Clock, Menu, Search, X } from "lucide-react";
import { UserBadge, useAuthStore } from "../../features/auth";
import { MobileMenu } from "./MobileMenu";
import logoImg from "../../assets/canon-dGames.png";

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, isAdmin, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full bg-black/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Marca completa visible tanto en móvil como en escritorio */}
        <NavLink
          to="/"
          onClick={() => setMobileMenuOpen(false)}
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

        {/* Navegación horizontal en Tablet y Escritorio (md: en adelante) */}
        <div className="hidden md:flex items-center gap-2.5 lg:gap-4 min-w-0">
          <nav className="flex items-center gap-1.5 lg:gap-2">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-2.5 lg:px-3.5 py-1.5 rounded-lg text-xs lg:text-sm font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-neon-cyan/15 border border-neon-cyan text-white shadow-[0_0_10px_rgba(0,229,255,0.3)]"
                    : "bg-white/5 border border-transparent text-slate-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              Inicio
            </NavLink>

            <NavLink
              to="/horarios"
              className={({ isActive }) =>
                `px-2.5 lg:px-3.5 py-1.5 rounded-lg text-xs lg:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? "bg-neon-cyan/15 border border-neon-cyan text-neon-cyan shadow-[0_0_10px_rgba(0,229,255,0.3)]"
                    : "bg-white/5 border border-transparent text-slate-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Horarios</span>
            </NavLink>

            <NavLink
              to="/reservaciones"
              className={({ isActive }) =>
                `px-2.5 lg:px-3.5 py-1.5 rounded-lg text-xs lg:text-sm font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-neon-pink/15 border border-neon-pink text-white shadow-[0_0_10px_rgba(255,42,119,0.35)]"
                    : "bg-white/5 border border-transparent text-slate-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              Reservar
            </NavLink>

            <NavLink
              to="/mi-turno"
              className={({ isActive }) =>
                `px-2.5 lg:px-3.5 py-1.5 rounded-lg text-xs lg:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? "bg-transparent border border-neon-yellow text-white shadow-[0_0_10px_rgba(255,230,0,0.35)]"
                    : "bg-white/5 border border-transparent text-slate-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Mi Turno</span>
            </NavLink>
          </nav>

          <UserBadge />
        </div>

        {/* Botón Hamburguesa en Móvil (< md) */}
        <div className="flex md:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? "Cerrar menú" : "Abrir menú de navegación"
            }
            aria-expanded={mobileMenuOpen}
            className={`p-2.5 rounded-lg border transition-all duration-200 flex items-center justify-center cursor-pointer ${
              mobileMenuOpen
                ? "bg-neon-pink/15 border-neon-pink text-neon-pink shadow-[0_0_12px_rgba(255,42,119,0.5)]"
                : "bg-white/5 border-white/10 text-slate-300 hover:text-white hover:border-white/30"
            }`}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 transition-transform" />
            ) : (
              <Menu className="w-5 h-5 transition-transform" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <MobileMenu
          isAuthenticated={isAuthenticated}
          isAdmin={isAdmin}
          onClose={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
        />
      )}
    </header>
  );
};
