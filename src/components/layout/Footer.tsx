import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { Clock, MapPin, Video } from "lucide-react";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";

export const Footer: React.FC = () => {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-black/85 backdrop-blur-md border-t border-white/10 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        {/* Fila práctica de contacto y canales directos */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-x-6 gap-y-2.5 text-xs text-slate-300">
          <span className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
            <span>Lun – Sáb • 2:30 PM – 10:00 PM</span>
          </span>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Lauro+G.+Caloca+304,+Zacatecas,+Mexico"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-neon-cyan transition-colors underline-offset-2 hover:underline"
            >
              <MapPin className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
              <span>Lauro G. Caloca #304, Zacatecas</span>
            </a>

            <a
              href="https://www.facebook.com/CanonDGames"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-neon-pink transition-colors underline-offset-2 hover:underline"
            >
              <Video className="w-3.5 h-3.5 text-neon-pink shrink-0" />
              <span>Facebook / Streams</span>
            </a>
          </div>
        </div>

        {/* Barra inferior discreta: Copyright, Privacidad y Admin */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-500">
          <p className="font-mono text-[11px] sm:text-xs text-center sm:text-left">
            © {new Date().getFullYear()} Canon-D Games. Todos los derechos
            reservados.
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="text-slate-400 hover:text-neon-yellow transition-colors cursor-pointer"
            >
              Aviso de Privacidad
            </button>
            <span className="text-white/20" aria-hidden="true">
              •
            </span>
            <NavLink
              to="/admin/login"
              onClick={handleScrollTop}
              className="text-zinc-500 hover:text-neon-pink transition-colors"
            >
              Admin
            </NavLink>
          </div>
        </div>
      </div>

      <PrivacyNoticeModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </footer>
  );
};
