import { User, UserRole } from './auth.model';

export interface UserListItem extends User {
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

export interface UpdateUserRoleRequest {
  userId: string;
  role: UserRole;
}
