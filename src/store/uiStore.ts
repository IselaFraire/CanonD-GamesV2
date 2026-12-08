import { create } from "zustand";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  durationMs?: number;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
}

interface PendingConfirm {
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
}

interface UiState {
  isGlobalLoading: boolean;
  loadingMessage: string;
  toasts: ToastItem[];
  confirmDialog: PendingConfirm | null;
  showLoader: (message?: string) => void;
  hideLoader: () => void;
  addToast: (type: ToastType, message: string, durationMs?: number) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  requestConfirm: (options: ConfirmOptions) => Promise<boolean>;
  resolveConfirm: (confirmed: boolean) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  isGlobalLoading: false,
  loadingMessage: "PROCESANDO...",
  toasts: [],
  confirmDialog: null,

  showLoader: (message: string = "PROCESANDO...") =>
    set({ isGlobalLoading: true, loadingMessage: message }),

  hideLoader: () =>
    set({ isGlobalLoading: false, loadingMessage: "PROCESANDO..." }),

  addToast: (type: ToastType, message: string, durationMs: number = 4000) => {
    const id = crypto.randomUUID();
    set((state) => ({
      toasts: [...state.toasts, { id, type, message, durationMs }],
    }));
    return id;
  },

  removeToast: (id: string) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),

  clearToasts: () => set({ toasts: [] }),

  requestConfirm: (options: ConfirmOptions) => {
    const previous = get().confirmDialog;
    if (previous) {
      previous.resolve(false);
    }

    return new Promise<boolean>((resolve) => {
      set({
        confirmDialog: {
          options,
          resolve,
        },
      });
    });
  },

  resolveConfirm: (confirmed: boolean) => {
    const current = get().confirmDialog;
    if (current) {
      current.resolve(confirmed);
    }
    set({ confirmDialog: null });
  },
}));
