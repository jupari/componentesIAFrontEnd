import { UserRole } from './auth.model';

/** Matches what GET /api/Auth/users will return (Etapa 2) */
export interface UserListItem {
  id: string;
  userName: string;
  email: string;
  name: string;
  role: UserRole;
  roleId?: string;
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

/** POST /api/Auth/register — body */
export interface CreateUserRequest {
  userName: string;
  email: string;
  password: string;
}
