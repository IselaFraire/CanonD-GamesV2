import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { useAuthStore } from "../../../store/authStore";
import { MobileMenu } from "../MobileMenu";
import { Navbar } from "../Navbar";

describe("Navbar y MobileMenu (barra inferior móvil/tablet)", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
    });
  });

  it("no renderiza botón de menú hamburguesa en Navbar y muestra la barra inferior fija con las 5 rutas incluyendo Admin", () => {
    render(
      <MemoryRouter initialEntries={["/reservaciones"]}>
        <Navbar />
        <MobileMenu />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole("button", { name: /menú/i }),
    ).not.toBeInTheDocument();

    const bottomNav = screen.getByRole("navigation", {
      name: /navegación principal móvil y tablet/i,
    });
    expect(bottomNav.className).toContain("fixed");
    expect(bottomNav.className).toContain("bottom-0");
    expect(bottomNav.className).toContain("lg:hidden");

    expect(within(bottomNav).getByRole("link", { name: /inicio/i })).toHaveAttribute(
      "href",
      "/",
    );
    expect(within(bottomNav).getByRole("link", { name: /horarios/i })).toHaveAttribute(
      "href",
      "/horarios",
    );
    const reservarLink = within(bottomNav).getByRole("link", {
      name: /reservar/i,
    });
    expect(reservarLink).toHaveAttribute("href", "/reservaciones");
    expect(reservarLink).toHaveAttribute("aria-current", "page");

    expect(within(bottomNav).getByRole("link", { name: /mi turno/i })).toHaveAttribute(
      "href",
      "/mi-turno",
    );

    // Sin sesión activa, Admin apunta a /admin/login
    expect(within(bottomNav).getByRole("link", { name: /admin/i })).toHaveAttribute(
      "href",
      "/admin/login",
    );
  });

  it("dirige el botón Admin de la barra inferior directo a /admin cuando ya existe sesión administrativa", () => {
    useAuthStore.setState({
      user: {
        id: "adm-1",
        nickname: "Admin",
        email: "admin@canondgames.mx",
        skillLevel: "Admin",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      isAuthenticated: true,
      isAdmin: true,
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <MobileMenu />
      </MemoryRouter>,
    );

    const bottomNav = screen.getByRole("navigation", {
      name: /navegación principal móvil y tablet/i,
    });
    expect(within(bottomNav).getByRole("link", { name: /admin/i })).toHaveAttribute(
      "href",
      "/admin",
    );
  });
});
