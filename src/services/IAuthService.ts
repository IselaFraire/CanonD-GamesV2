import type { AuthResponse, LoginCredentials } from "../types/auth";

export interface IAuthService {
  login(credentials: LoginCredentials): Promise<AuthResponse>;
  logout(): Promise<void>;
}
