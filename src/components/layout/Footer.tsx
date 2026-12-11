import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";

export const Footer: React.FC = () => {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full bg-surface-base/90 backdrop-blur-md border-t border-surface-border mt-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-1 text-[11px] sm:text-xs text-zinc-400">
        <p className="font-mono text-zinc-500 whitespace-nowrap">
          © {new Date().getFullYear()} Canon-D Games
        </p>

        <div className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap">
          <a
            href="https://www.google.com/maps/search/?api=1&query=Lauro+G.+Caloca+304,+Zacatecas,+Mexico"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-neon-cyan transition-colors"
          >
            Ubicación
          </a>
          <span className="text-white/20" aria-hidden="true">
            •
          </span>
          <a
            href="https://www.facebook.com/CanonDGames"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-neon-pink transition-colors"
          >
            Facebook
          </a>
          <span className="text-white/20" aria-hidden="true">
            •
          </span>
          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="hover:text-neon-yellow transition-colors cursor-pointer"
          >
            Privacidad
          </button>
          <span className="hidden lg:inline text-white/20" aria-hidden="true">
            •
          </span>
          <NavLink
            to="/admin/login"
            onClick={handleScrollTop}
            className="hidden lg:inline text-zinc-500 hover:text-neon-pink transition-colors"
          >
            Admin
          </NavLink>
        </div>
      </div>

      <PrivacyNoticeModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </footer>
  );
};
