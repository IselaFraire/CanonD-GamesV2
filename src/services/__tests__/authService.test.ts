import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AUTH_CONFIG } from "../../config/authConfig";
import { MockAuthService } from "../authService";

describe("MockAuthService", () => {
  let service: MockAuthService;
  const originalLoginDelay = AUTH_CONFIG.LOGIN_NETWORK_DELAY_MS;

  beforeEach(() => {
    localStorage.clear();
    AUTH_CONFIG.LOGIN_NETWORK_DELAY_MS = 0;
    service = new MockAuthService();
  });

  afterEach(() => {
    AUTH_CONFIG.LOGIN_NETWORK_DELAY_MS = originalLoginDelay;
  });

  it("permite iniciar sesión con usuario administrador precargado sin exponer passwordHash", async () => {
    const response = await service.login({
      emailOrNickname: "Admin_CanonD",
      password: "admin123",
    });

    expect(response.user.nickname).toBe("Admin_CanonD");
    expect(response.user.role).toBe("admin");
    expect(response.token).toMatch(/^mock_jwt_/);
    expect("passwordHash" in response.user).toBe(false);
  });

  it("permite iniciar sesión por correo administrativo y cerrar sesión", async () => {
    const response = await service.login({
      emailOrNickname: "admin@canondgames.mx",
      password: "admin123",
    });

    expect(response.user.email).toBe("admin@canondgames.mx");
    await expect(service.logout()).resolves.toBeUndefined();
  });

  it("rechaza credenciales con usuario inexistente o contraseña incorrecta", async () => {
    await expect(
      service.login({
        emailOrNickname: "NoExiste99",
        password: "admin123",
      }),
    ).rejects.toThrow(/no encontrado/i);

    await expect(
      service.login({
        emailOrNickname: "Admin_CanonD",
        password: "claveIncorrecta",
      }),
    ).rejects.toThrow(/contraseña incorrecta/i);
  });
});
