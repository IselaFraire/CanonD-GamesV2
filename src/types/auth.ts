export type UserRole = "admin";

export interface UserProfile {
  id: string;
  nickname: string;
  email: string;
  role?: UserRole;
  phone?: string;
  skillLevel?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface LoginCredentials {
  emailOrNickname: string;
  password: string;
}

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface AuthResponse {
  user: UserProfile;
  token: string;
}
