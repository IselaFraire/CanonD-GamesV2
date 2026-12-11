import type { IAuthService } from "./IAuthService";
import type { AuthResponse, LoginCredentials } from "../types/auth";
import { mockLogin } from "../utils/mockAuthStorage";

export class MockAuthService implements IAuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return mockLogin(credentials);
  }

  async logout(): Promise<void> {
    return Promise.resolve();
  }
}

class LazyFirebaseAuthService implements IAuthService {
  private delegatePromise?: Promise<IAuthService>;

  private getDelegate(): Promise<IAuthService> {
    this.delegatePromise ??= import("./firebase/firebaseAuthService").then(
      ({ FirebaseAuthService }) => new FirebaseAuthService(),
    );
    return this.delegatePromise;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return (await this.getDelegate()).login(credentials);
  }

  async logout(): Promise<void> {
    return (await this.getDelegate()).logout();
  }
}

export const authService: IAuthService =
  import.meta.env.VITE_DATA_PROVIDER === "firebase"
    ? new LazyFirebaseAuthService()
    : new MockAuthService();
