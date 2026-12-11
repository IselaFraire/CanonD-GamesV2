import React, { useEffect } from "react";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";
import { useUiStore } from "../../store/uiStore";
import type { ToastItem, ToastType } from "../../store/uiStore";

interface ToastCardProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

const TOAST_STYLES: Record<
  ToastType,
  { borderClass: string; iconClass: string; Icon: React.ElementType }
> = {
  success: {
    borderClass:
      "border-neon-green shadow-[0_4px_24px_rgba(57,255,20,0.25)]",
    iconClass: "text-neon-green",
    Icon: CheckCircle2,
  },
  error: {
    borderClass:
      "border-neon-pink shadow-[0_4px_24px_rgba(255,42,119,0.3)]",
    iconClass: "text-neon-pink",
    Icon: AlertCircle,
  },
  warning: {
    borderClass:
      "border-amber-400 shadow-[0_4px_24px_rgba(251,191,36,0.25)]",
    iconClass: "text-amber-400",
    Icon: AlertTriangle,
  },
  info: {
    borderClass:
      "border-neon-cyan shadow-[0_4px_24px_rgba(0,229,255,0.25)]",
    iconClass: "text-neon-cyan",
    Icon: Info,
  },
};

const ToastCard: React.FC<ToastCardProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const duration = toast.durationMs ?? 4000;
    if (duration <= 0) return;

    const timer = window.setTimeout(() => {
      onDismiss(toast.id);
    }, duration);

    return () => window.clearTimeout(timer);
  }, [toast.id, toast.durationMs, onDismiss]);

  const { borderClass, iconClass, Icon } = TOAST_STYLES[toast.type];

  return (
    <div
      className={`pointer-events-auto w-full px-4 sm:px-6 py-3.5 bg-surface-elevated/95 backdrop-blur-md border-b-2 ${borderClass} text-zinc-100 transition-all duration-300`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center justify-center gap-2.5 flex-1">
          <Icon className={`w-5 h-5 shrink-0 ${iconClass}`} />
          <p className="text-xs sm:text-sm font-semibold leading-snug break-words">
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Cerrar notificación"
          className="text-zinc-400 hover:text-white transition-colors p-1 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 inset-x-0 w-full z-[120] flex flex-col pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </div>
  );
};
