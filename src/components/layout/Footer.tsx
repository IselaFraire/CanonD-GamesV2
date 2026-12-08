import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { Clock, MapPin, Phone } from "lucide-react";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";

export const Footer: React.FC = () => {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-black/80 border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-sm">
          <div>
            <h4 className="text-white font-bold tracking-wider uppercase mb-3">
              Menú
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <NavLink
                  to="/"
                  onClick={handleScrollTop}
                  className="hover:text-neon-cyan transition-colors"
                >
                  Inicio
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/reservaciones"
                  onClick={handleScrollTop}
                  className="hover:text-neon-cyan transition-colors"
                >
                  Sistema de Reservas
                </NavLink>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowPrivacyModal(true)}
                  className="hover:text-neon-yellow transition-colors cursor-pointer"
                >
                  Aviso de Privacidad
                </button>
              </li>
              <li>
                <NavLink
                  to="/admin/login"
                  onClick={handleScrollTop}
                  className="hover:text-neon-pink transition-colors text-zinc-500 hover:text-white"
                >
                  Acceso Personal / Admin
                </NavLink>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold tracking-wider uppercase mb-3 text-neon-pink">
              Info
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              Espacio privado de entrenamiento competitivo para Pump It Up
              Phoenix. Mantenimiento premium, tapetes ajustados y audio de alta
              fidelidad.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold tracking-wider uppercase mb-3">
              Contacto
            </h4>
            <p className="text-xs text-slate-400 mb-2 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
              <span>Horario: Lun - Sáb (2:30 - 10:00 hrs)</span>
            </p>
            <p className="text-xs text-slate-400 mb-2 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
              <a
                href="https://wa.me/524921181610"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-neon-cyan transition-colors underline-offset-2 hover:underline"
              >
                WhatsApp: +52 (492) 118-1610
              </a>
            </p>
            <p className="text-xs text-slate-400 flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-neon-cyan shrink-0 mt-0.5" />
              <a
                href="https://www.google.com/maps/search/?api=1&query=Lauro+G.+Caloca+304,+Zacatecas,+Mexico"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-neon-cyan transition-colors underline-offset-2 hover:underline"
              >
                Localización: Lauro G. Caloca #304, Zacatecas, México
              </a>
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold tracking-wider uppercase mb-3">
              Comunidad
            </h4>
            <div className="flex gap-3">
              <a
                href="https://www.facebook.com/CanonDGames"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center text-xs text-slate-300 hover:border-neon-cyan hover:text-neon-cyan hover:shadow-neon-cyan transition-all"
              >
                FB
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 font-mono">
          <p>
            © {new Date().getFullYear()} Canon-D Games. Todos los derechos
            reservados.
          </p>
        </div>
      </div>

      <PrivacyNoticeModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </footer>
  );
};
