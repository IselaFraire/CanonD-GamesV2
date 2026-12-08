import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "../ErrorBoundary";

const BrokenComponent: React.FC = () => {
  throw new Error("Fallo crítico simulado");
};

describe("ErrorBoundary", () => {
  it("captura errores de renderizado y muestra la pantalla de recuperación", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/Fallo crítico simulado/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Recargar Aplicación/i }),
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
