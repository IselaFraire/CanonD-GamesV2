import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { LoginCredentials, UserProfile } from "../types/auth";
import { authService } from "../services/authService";

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  authError: string | null;

  // Acciones exclusivas de sesión administrativa
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      isLoading: false,
      authError: null,

      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, authError: null });
        try {
          const response = await authService.login(credentials);
          const hasAdminRole = response.user.role === "admin";

          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isAdmin: hasAdminRole,
            authError: null,
          });

          return true;
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Ocurrió un error inesperado al iniciar sesión.";
          set({ authError: message });
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        authService.logout().catch(() => {});
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isAdmin: false,
          authError: null,
        });
      },

      clearError: () => {
        set({ authError: null });
      },
    }),
    {
      name: "canond_auth_session",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        isAdmin: state.isAdmin,
      }),
    },
  ),
);

if (
  typeof window !== "undefined" &&
  import.meta.env.VITE_DATA_PROVIDER === "firebase"
) {
  import("../services/firebase/firebaseAuthService")
    .then(({ subscribeFirebaseAuthSession }) => {
      subscribeFirebaseAuthSession(() => {
        if (useAuthStore.getState().isAuthenticated) {
          useAuthStore.setState({
            user: null,
            token: null,
            isAuthenticated: false,
            isAdmin: false,
            authError: null,
          });
        }
      });
    })
    .catch((err) => {
      console.error("No se pudo suscribir al estado de Firebase Auth:", err);
    });
}
