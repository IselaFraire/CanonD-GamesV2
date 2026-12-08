import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useUiStore } from "../../../store/uiStore";
import { ToastContainer } from "../ToastContainer";
import { ConfirmModal } from "../ConfirmModal";

describe("ToastContainer y ConfirmModal integrados con uiStore", () => {
  beforeEach(() => {
    useUiStore.setState({
      isGlobalLoading: false,
      loadingMessage: "PROCESANDO...",
      toasts: [],
      confirmDialog: null,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("muestra notificaciones Toast con role='status' y las cierra automáticamente", () => {
    vi.useFakeTimers();
    render(<ToastContainer />);

    act(() => {
      useUiStore
        .getState()
        .addToast("success", "Datos del turno copiados.", 2000);
    });

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Datos del turno copiados.")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2100);
    });

    expect(
      screen.queryByText("Datos del turno copiados."),
    ).not.toBeInTheDocument();
  });

  it("resuelve requestConfirm en true al confirmar y en false con Escape", async () => {
    render(<ConfirmModal />);

    let confirmPromise!: Promise<boolean>;
    act(() => {
      confirmPromise = useUiStore.getState().requestConfirm({
        title: "Cancelar Reservación",
        message: "¿Confirmas cancelar este turno?",
        confirmLabel: "Sí, cancelar",
        cancelLabel: "Volver",
      });
    });

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByText("Cancelar Reservación")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }));
    await expect(confirmPromise).resolves.toBe(true);

    let cancelPromise!: Promise<boolean>;
    act(() => {
      cancelPromise = useUiStore.getState().requestConfirm({
        title: "Eliminar Norma",
        message: "¿Eliminar esta regla?",
      });
    });

    fireEvent.keyDown(window, { key: "Escape" });
    await expect(cancelPromise).resolves.toBe(false);
  });
});
