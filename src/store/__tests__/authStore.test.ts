import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AUTH_CONFIG } from "../../config/authConfig";
import { useAuthStore } from "../authStore";

describe("useAuthStore", () => {
  const originalLoginDelay = AUTH_CONFIG.LOGIN_NETWORK_DELAY_MS;

  beforeEach(() => {
    localStorage.clear();
    AUTH_CONFIG.LOGIN_NETWORK_DELAY_MS = 0;
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      isLoading: false,
      authError: null,
    });
  });

  afterEach(() => {
    AUTH_CONFIG.LOGIN_NETWORK_DELAY_MS = originalLoginDelay;
  });

  it("autentica a un administrador y asigna isAdmin = true", async () => {
    const ok = await useAuthStore.getState().login({
      emailOrNickname: "Admin_CanonD",
      password: "admin123",
    });

    expect(ok).toBe(true);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.isAdmin).toBe(true);
    expect(state.user?.nickname).toBe("Admin_CanonD");
    expect(state.authError).toBeNull();
  });

  it("registra mensaje en authError cuando las credenciales fallan y permite limpiarlo", async () => {
    const ok = await useAuthStore.getState().login({
      emailOrNickname: "Admin_CanonD",
      password: "wrong-password",
    });

    expect(ok).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().authError).toMatch(/contraseña incorrecta/i);

    useAuthStore.getState().clearError();
    expect(useAuthStore.getState().authError).toBeNull();
  });

  it("limpia la sesión administrativa al ejecutar logout", async () => {
    await useAuthStore.getState().login({
      emailOrNickname: "Admin_CanonD",
      password: "admin123",
    });

    useAuthStore.getState().logout();
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isAdmin).toBe(false);
  });
});
