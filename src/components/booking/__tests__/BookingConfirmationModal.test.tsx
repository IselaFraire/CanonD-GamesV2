import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BookingConfirmationModal } from "../BookingConfirmationModal";
import { useUiStore } from "../../../store/uiStore";
import type { BookingSlot } from "../../../types";

const sampleBooking: BookingSlot = {
  id: "b-123",
  machineId: "machine-1",
  date: "2026-12-04",
  time: "16:00",
  durationMinutes: 60,
  bookedBy: {
    nickname: "ZacPump",
    phone: "4921181610",
  },
  cancellationPin: "4821",
  allowVersus: false,
  sessionType: "Entrenamiento",
  streamFacebookLive: false,
};

describe("BookingConfirmationModal", () => {
  beforeEach(() => {
    useUiStore.getState().clearToasts();
  });

  it("muestra resumen en formato DD/MM/YYYY, enlace a Google Calendar y copia PIN disparando Toast", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: { writeText: writeTextMock },
    });

    const onClose = vi.fn();
    render(
      <BookingConfirmationModal booking={sampleBooking} onClose={onClose} />,
    );

    expect(screen.getByText("¡Reservación realizada!")).toBeInTheDocument();
    expect(screen.getByText("04/12/2026")).toBeInTheDocument();
    expect(screen.getByText(/PIN \(4821\)/)).toBeInTheDocument();

    const calendarLink = screen.getByRole("link", {
      name: /Agendar en Google Calendar/i,
    });
    expect(calendarLink).toHaveAttribute(
      "href",
      expect.stringContaining("calendar.google.com/calendar/render"),
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Copiar datos y PIN/i }),
    );

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });
    expect(writeTextMock.mock.calls[0][0]).toContain("4821");
    expect(useUiStore.getState().toasts).toHaveLength(1);
    expect(useUiStore.getState().toasts[0].type).toBe("success");
  });
});
