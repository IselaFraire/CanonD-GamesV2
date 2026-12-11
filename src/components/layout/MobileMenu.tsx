import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { CalendarPlus, Clock, Home, Search, Shield } from "lucide-react";
import { useAuthStore } from "../../store/authStore";

interface BottomNavItem {
  to: string;
  label: string;
  end?: boolean;
  matchPrefix?: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeTextClass: string;
  activeBarClass: string;
}

/**
 * Barra de navegación inferior fija para vistas móvil y tablet (< lg / 1024px).
 */
export const MobileMenu: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated, isAdmin } = useAuthStore();

  const items: BottomNavItem[] = [
    {
      to: "/",
      label: "Inicio",
      end: true,
      Icon: Home,
      activeTextClass: "text-neon-cyan",
      activeBarClass: "bg-neon-cyan shadow-[0_0_10px_var(--color-neon-cyan)]",
    },
    {
      to: "/horarios",
      label: "Horarios",
      Icon: Clock,
      activeTextClass: "text-neon-cyan",
      activeBarClass: "bg-neon-cyan shadow-[0_0_10px_var(--color-neon-cyan)]",
    },
    {
      to: "/reservaciones",
      label: "Reservar",
      Icon: CalendarPlus,
      activeTextClass: "text-neon-pink",
      activeBarClass: "bg-neon-pink shadow-[0_0_10px_var(--color-neon-pink)]",
    },
    {
      to: "/mi-turno",
      label: "Mi Turno",
      Icon: Search,
      activeTextClass: "text-neon-yellow",
      activeBarClass: "bg-neon-yellow shadow-[0_0_10px_var(--color-neon-yellow)]",
    },
    {
      to: isAuthenticated && isAdmin ? "/admin" : "/admin/login",
      label: "Admin",
      matchPrefix: "/admin",
      Icon: Shield,
      activeTextClass: "text-amber-400",
      activeBarClass: "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)]",
    },
  ];

  return (
    <nav
      aria-label="Navegación principal móvil y tablet"
      className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-surface-elevated/95 backdrop-blur-xl border-t border-surface-border shadow-[0_-8px_30px_rgba(0,0,0,0.8)] pb-[env(safe-area-inset-bottom)] transition-colors duration-300"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-5 h-16 px-1 sm:px-3">
        {items.map(
          ({
            to,
            label,
            end,
            matchPrefix,
            Icon,
            activeTextClass,
            activeBarClass,
          }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) => {
                const active = matchPrefix
                  ? location.pathname.startsWith(matchPrefix)
                  : isActive;
                return `relative flex flex-col items-center justify-center gap-1 text-[10px] sm:text-xs font-extrabold transition-all select-none active:scale-95 ${
                  active ? activeTextClass : "text-zinc-400 hover:text-zinc-100"
                }`;
              }}
            >
              {({ isActive }) => {
                const active = matchPrefix
                  ? location.pathname.startsWith(matchPrefix)
                  : isActive;
                return (
                  <>
                    {active && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-0 left-1/2 -translate-x-1/2 w-7 sm:w-10 h-0.5 rounded-b-full ${activeBarClass}`}
                      />
                    )}
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        active ? "scale-110" : ""
                      }`}
                    />
                    <span className="leading-none tracking-tight">{label}</span>
                  </>
                );
              }}
            </NavLink>
          ),
        )}
      </div>
    </nav>
  );
};
