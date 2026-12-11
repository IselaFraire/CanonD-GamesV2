import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { ShieldCheck, X } from "lucide-react";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";

export interface PrivacyNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyNoticeModal: React.FC<PrivacyNoticeModalProps> = ({
  isOpen,
  onClose,
}) => {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="relative bg-surface-card/95 border border-neon-pink/40 p-6 rounded-2xl max-w-lg w-full text-zinc-300 shadow-[0_0_35px_rgba(255,51,85,0.2)] space-y-4"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso de privacidad"
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 pr-6">
          <ShieldCheck className="w-6 h-6 text-neon-pink shrink-0" />
          <h3
            id="privacy-modal-title"
            className="text-base sm:text-lg font-bold text-neon-pink uppercase"
          >
            Aviso de Privacidad
          </h3>
        </div>

        <p className="text-xs leading-relaxed text-zinc-300">
          Canon-D Games recaba únicamente los datos necesarios para gestionar tu
          turno:{" "}
          <strong className="text-white">
            nickname, teléfono/WhatsApp, correo electrónico opcional y PIN
            cifrado de 4 dígitos
          </strong>
          , además de la modalidad de juego elegida.
        </p>

        <p className="text-xs leading-relaxed text-zinc-400">
          La información se resguarda de forma segura mediante infraestructura
          en la nube para asignación, consulta y cancelación exclusiva de
          reservaciones. Los horarios públicos muestran disponibilidad sin
          exponer tu teléfono ni tu PIN ante otros visitantes, y no compartimos
          tus datos con terceros.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-neon-pink/20 hover:bg-neon-pink/35 border border-neon-pink text-neon-pink font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
        >
          Entendido
        </button>
      </div>
    </div>,
    document.body,
  );
};
