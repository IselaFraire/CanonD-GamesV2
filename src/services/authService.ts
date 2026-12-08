import type { IAuthService } from "./IAuthService";
import type { AuthResponse, LoginCredentials } from "../types/auth";
import { mockLogin } from "../utils/mockAuthStorage";
import { isFirebaseProviderEnabled } from "../config/firebaseConfig";
import { FirebaseAuthService } from "./firebase/firebaseAuthService";

export class MockAuthService implements IAuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return mockLogin(credentials);
  }

  async logout(): Promise<void> {
    return Promise.resolve();
  }
}

export const authService: IAuthService = isFirebaseProviderEnabled()
  ? new FirebaseAuthService()
  : new MockAuthService();
