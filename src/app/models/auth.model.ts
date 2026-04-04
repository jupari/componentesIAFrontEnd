export interface AuthToken {
  access_token: string;
  token_type: string;
  expires_in?: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export type UserRole = 'admin' | 'analyst' | 'viewer';

export interface LoginRequest {
  email: string;
  password: string;
}
