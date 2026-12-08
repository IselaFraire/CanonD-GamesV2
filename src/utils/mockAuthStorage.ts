import type {
  AuthResponse,
  LoginCredentials,
  StoredUser,
  UserProfile,
} from "../types/auth";
import { hashPassword } from "./crypto";
import { AUTH_CONFIG } from "../config/authConfig";

const STORAGE_USERS_KEY = "canond_auth_users";

// Hash SHA-256 de "admin123"
const ADMIN_PASSWORD_HASH =
  "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9";

// Usuarios administrativos precargados para entorno Mock
const INITIAL_PRELOADED_ADMINS: StoredUser[] = [
  {
    id: "admin_01",
    nickname: "Admin_CanonD",
    email: "admin@canondgames.mx",
    role: "admin",
    phone: "4921181610",
    skillLevel: "Administrador",
    createdAt: "2024-01-01T00:00:00.000Z",
    passwordHash: ADMIN_PASSWORD_HASH,
  },
];

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function getStoredAdmins(): StoredUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (!raw) {
      localStorage.setItem(
        STORAGE_USERS_KEY,
        JSON.stringify(INITIAL_PRELOADED_ADMINS),
      );
      return INITIAL_PRELOADED_ADMINS;
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      let modified = false;

      for (const preloaded of INITIAL_PRELOADED_ADMINS) {
        const exists = parsed.some(
          (u: StoredUser) =>
            u.email.toLowerCase() === preloaded.email.toLowerCase() ||
            u.nickname.toLowerCase() === preloaded.nickname.toLowerCase(),
        );
        if (!exists) {
          parsed.push(preloaded);
          modified = true;
        } else {
          const current = parsed.find(
            (u: StoredUser) =>
              u.email.toLowerCase() === preloaded.email.toLowerCase(),
          );
          if (
            current &&
            (current.role !== "admin" ||
              current.passwordHash !== preloaded.passwordHash)
          ) {
            current.role = "admin";
            current.passwordHash = preloaded.passwordHash;
            modified = true;
          }
        }
      }

      if (modified) {
        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(parsed));
      }

      return parsed;
    }

    localStorage.setItem(
      STORAGE_USERS_KEY,
      JSON.stringify(INITIAL_PRELOADED_ADMINS),
    );
    return INITIAL_PRELOADED_ADMINS;
  } catch {
    return INITIAL_PRELOADED_ADMINS;
  }
}

function stripPasswordHash(user: StoredUser): UserProfile {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash: _passwordHash, ...profile } = user;
  return profile;
}

/**
 * Genera un mock JWT estructurado con expiración simulada de 24 horas.
 */
function createMockJwt(userId: string): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({
      sub: userId,
      iss: "canond-games-auth",
      exp: Math.floor(Date.now() / 1000) + 86400,
    }),
  );
  const signature = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `mock_jwt_${header}.${payload}.${signature}`;
}

export async function mockLogin(
  credentials: LoginCredentials,
): Promise<AuthResponse> {
  await delay(AUTH_CONFIG.LOGIN_NETWORK_DELAY_MS);

  const users = getStoredAdmins();
  const identifier = credentials.emailOrNickname.trim().toLowerCase();
  const inputHash = await hashPassword(credentials.password);

  const foundUser = users.find(
    (u) =>
      u.email.toLowerCase() === identifier ||
      u.nickname.toLowerCase() === identifier,
  );

  if (!foundUser) {
    throw new Error("Credenciales inválidas: usuario o correo no encontrado.");
  }

  if (foundUser.passwordHash !== inputHash) {
    throw new Error("Credenciales inválidas: contraseña incorrecta.");
  }

  if (foundUser.role !== "admin") {
    throw new Error("Acceso denegado: la cuenta no posee permisos administrativos.");
  }

  return {
    user: stripPasswordHash(foundUser),
    token: createMockJwt(foundUser.id),
  };
}
