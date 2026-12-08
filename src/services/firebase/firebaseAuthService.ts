import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { FirebaseError } from "firebase/app";
import type { IAuthService } from "../IAuthService";
import type {
  AuthResponse,
  LoginCredentials,
  UserProfile,
} from "../../types/auth";
import { getFirebaseServices } from "../../config/firebaseConfig";

function mapFirebaseAuthError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Credenciales inválidas: correo o contraseña incorrectos.";
      case "auth/invalid-email":
        return "El formato del correo electrónico no es válido.";
      case "auth/too-many-requests":
        return "Demasiados intentos fallidos. Espera unos minutos antes de volver a intentar.";
      case "auth/user-disabled":
        return "Esta cuenta administrativa se encuentra deshabilitada.";
      case "auth/network-request-failed":
        return "Error de conexión de red al verificar tus credenciales.";
      default:
        return "No fue posible autenticar la sesión administrativa.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Ocurrió un error inesperado al iniciar sesión.";
}

export class FirebaseAuthService implements IAuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const email = credentials.emailOrNickname.trim();
    if (!email.includes("@")) {
      throw new Error(
        "En modo Firebase ingresa tu correo electrónico administrativo (ej. admin@canondgames.mx).",
      );
    }

    const { auth, db } = getFirebaseServices();

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        credentials.password,
      );
      const fbUser = userCredential.user;
      const tokenResult = await fbUser.getIdTokenResult(true);

      let hasAdminPrivilege = tokenResult.claims.admin === true;
      let adminDocNickname: string | undefined;

      if (!hasAdminPrivilege) {
        const adminDocSnap = await getDoc(doc(db, "admins", fbUser.uid));
        if (adminDocSnap.exists()) {
          const adminData = adminDocSnap.data() as {
            active?: boolean;
            nickname?: string;
          };
          hasAdminPrivilege = adminData.active !== false;
          adminDocNickname = adminData.nickname;
        }
      }

      if (!hasAdminPrivilege) {
        await signOut(auth);
        throw new Error(
          "Acceso denegado: esta cuenta no posee permisos administrativos.",
        );
      }

      const fallbackName =
        fbUser.displayName || adminDocNickname || email.split("@")[0] || "Admin";

      const profile: UserProfile = {
        id: fbUser.uid,
        nickname: fallbackName,
        email: fbUser.email || email,
        role: "admin",
        skillLevel: "Administrador",
        createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
      };

      return {
        user: profile,
        token: tokenResult.token,
      };
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error), { cause: error });
    }
  }

  async logout(): Promise<void> {
    const { auth } = getFirebaseServices();
    await signOut(auth);
  }
}

export function subscribeFirebaseAuthSession(
  onRemoteSignOut: () => void,
): Unsubscribe {
  const { auth } = getFirebaseServices();
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      onRemoteSignOut();
    }
  });
}
