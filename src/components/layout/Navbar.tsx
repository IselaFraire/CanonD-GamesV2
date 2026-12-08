import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { HiMenu, HiX } from "react-icons/hi";
import { UserBadge, useAuthStore } from "../../features/auth";
import logoImg from "../../assets/canon-dGames.png";

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, isAdmin, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  // Cerrar menú móvil automáticamente al cambiar de ruta
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Cerrar menú móvil al presionar Escape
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
    <header className="sticky top-0 z-50 w-full bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <NavLink
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 group"
        >
          <img
            src={logoImg}
            alt="Canon-D Games Logo"
            className="w-10 h-10 group-hover:scale-105 transition-transform"
          />
          <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-cyan">
            Canon-D GAMES
          </span>
        </NavLink>

        {/* Desktop Navigation & UserBadge (md: en adelante) */}
        <div className="hidden md:flex items-center gap-6">
          <nav className="flex items-center gap-6">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `text-sm font-semibold tracking-wide uppercase transition-all duration-200 ${
                  isActive
                    ? "text-neon-cyan drop-shadow-[0_0_8px_#00e5ff]"
                    : "text-slate-400 hover:text-white"
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/reservaciones"
              className={({ isActive }) =>
                `text-sm font-semibold tracking-wide uppercase transition-all duration-200 ${
                  isActive
                    ? "text-neon-pink drop-shadow-[0_0_8px_#ff2a75]"
                    : "text-slate-400 hover:text-white"
                }`
              }
            >
              Reservaciones
            </NavLink>
          </nav>

          <UserBadge />
        </div>

        {/* Botón Hamburguesa Cyberpunk (< md) */}
        <div className="flex md:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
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
              <HiX className="w-5 h-5 transition-transform" />
            ) : (
              <HiMenu className="w-5 h-5 transition-transform" />
            )}
          </button>
        </div>
      </div>

      {/* Menú Desplegable Móvil Cyberpunk Glassmorphic (< md) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/10 bg-black/95 backdrop-blur-xl px-4 py-5 space-y-4 animate-fade-in shadow-2xl">
          <nav className="flex flex-col space-y-2">
            {/* Enlace al Panel de Control antes de Home (solo visible para admin) */}
            {isAuthenticated && isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center justify-between ${
                    isActive
                      ? "bg-neon-yellow/15 text-neon-yellow border border-neon-yellow/40 shadow-[0_0_12px_rgba(255,230,0,0.3)]"
                      : "text-neon-yellow/90 hover:bg-neon-yellow/10 hover:text-neon-yellow"
                  }`
                }
              >
                <span>Panel de administración</span>
                <span className="text-[10px] opacity-60"></span>
              </NavLink>
            )}

            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center justify-between ${
                  isActive
                    ? "bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/40 shadow-[0_0_12px_rgba(0,229,255,0.3)]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <span>Home</span>
              <span className="text-[10px] opacity-60"></span>
            </NavLink>

            <NavLink
              to="/reservaciones"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold transition-all duration-200 flex items-center justify-between ${
                  isActive
                    ? "bg-neon-pink/15 text-neon-pink border border-neon-pink/40 shadow-[0_0_12px_rgba(255,42,119,0.3)]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <span>Reservaciones</span>
              <span className="text-[10px] opacity-60"></span>
            </NavLink>

            {/* Enlace de Cerrar sesión como último elemento del menú móvil para admin */}
            {isAuthenticated && isAdmin && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm uppercase font-bold text-red-400 hover:text-white hover:bg-red-950/40 hover:border-red-500/50 transition-all duration-200 flex items-center justify-between cursor-pointer"
              >
                <span>Cerrar sesión</span>
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
