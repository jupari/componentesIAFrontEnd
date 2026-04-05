export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export type UserRole = 'admin' | 'analyst' | 'viewer';

/** POST /api/Auth/login — body */
export interface LoginRequest {
  userNameOrEmail: string;
  password: string;
}
