import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, X } from "lucide-react";
import { useUiStore } from "../../store/uiStore";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";

export const ConfirmModal: React.FC = () => {
  const confirmDialog = useUiStore((state) => state.confirmDialog);
  const resolveConfirm = useUiStore((state) => state.resolveConfirm);

  const isOpen = Boolean(confirmDialog);
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        resolveConfirm(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, resolveConfirm]);

  if (!confirmDialog) return null;

  const {
    title,
    message,
    confirmLabel = "Confirmar",
    cancelLabel = "Cancelar",
    variant = "danger",
  } = confirmDialog.options;

  const isWarning = variant === "warning";
  const borderGlowClass = isWarning
    ? "border-neon-yellow/50 shadow-[0_0_35px_rgba(255,230,0,0.2)]"
    : "border-neon-pink/50 shadow-[0_0_35px_rgba(255,42,119,0.25)]";
  const badgeClass = isWarning
    ? "border-neon-yellow/50 bg-neon-yellow/10 text-neon-yellow"
    : "border-neon-pink/50 bg-neon-pink/10 text-neon-pink";
  const confirmButtonClass = isWarning
    ? "bg-neon-yellow hover:bg-neon-yellow/90 text-black shadow-[0_0_15px_rgba(255,230,0,0.3)]"
    : "bg-neon-pink hover:bg-[#ff1464] text-white shadow-[0_0_15px_rgba(255,42,119,0.35)]";

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overscroll-none"
      onClick={() => resolveConfirm(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-description"
        onClick={(event) => event.stopPropagation()}
        className={`relative w-full max-w-md rounded-2xl bg-[#09090b]/95 border ${borderGlowClass} p-6 text-zinc-100 space-y-5`}
      >
        <button
          type="button"
          onClick={() => resolveConfirm(false)}
          aria-label="Cerrar diálogo"
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3.5 pr-6">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${badgeClass}`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h3
              id="confirm-modal-title"
              className="text-base sm:text-lg font-black uppercase tracking-wide text-white"
            >
              {title}
            </h3>
            <p
              id="confirm-modal-description"
              className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line"
            >
              {message}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => resolveConfirm(false)}
            className="py-2.5 px-4 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white font-bold text-xs uppercase transition-all cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => resolveConfirm(true)}
            className={`py-2.5 px-5 rounded-xl font-bold text-xs uppercase transition-all active:scale-[0.98] cursor-pointer ${confirmButtonClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
