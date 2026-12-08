import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BackgroundCanvas } from "../BackgroundCanvas";

describe("Fondo fijo Tapete PIU 5-Panel (BackgroundCanvas)", () => {
  it("renderiza permanentemente el lienzo fijo con data-bg-id='piu-pad' y oculto a lectores de pantalla", () => {
    render(<BackgroundCanvas />);

    const canvas = screen.getByTestId("background-canvas");
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute("data-bg-id", "piu-pad");
    expect(canvas).toHaveAttribute("aria-hidden", "true");
  });

  it("renderiza los dos tapetes vectoriales (Cabina 1 y Cabina 2) y la malla hexagonal sin capas blur pesadas", () => {
    const { container } = render(<BackgroundCanvas />);

    // 1 SVG para la malla hexagonal + 2 SVGs para los tapetes 5-Panel
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(3);

    // Cada tapete tiene 5 paneles activos con la animación .animate-piu-step (10 en total)
    const activePanels = container.querySelectorAll(".animate-piu-step");
    expect(activePanels).toHaveLength(10);

    // Verifica que no existan filtros blur pesados en el fondo
    expect(container.querySelector("[class*='blur-']")).toBeNull();
  });
});
