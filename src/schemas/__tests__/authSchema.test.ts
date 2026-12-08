import { describe, expect, it } from "vitest";
import { loginSchema } from "../authSchema";

describe("authSchema (Admin Login)", () => {
  it("acepta credenciales válidas con usuario o correo administrativo", () => {
    expect(
      loginSchema.safeParse({
        emailOrNickname: "Admin_CanonD",
        password: "admin123",
      }).success,
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        emailOrNickname: "admin@canondgames.mx",
        password: "admin123",
      }).success,
    ).toBe(true);
  });

  it("rechaza identificadores o contraseñas demasiado cortos", () => {
    const result = loginSchema.safeParse({
      emailOrNickname: "ab",
      password: "123",
    });
    expect(result.success).toBe(false);
  });
});
