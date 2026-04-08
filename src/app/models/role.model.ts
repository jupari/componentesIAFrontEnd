export interface RoleDto {
  id: string;
  name: string;
  description: string;
  permissionIds: string[];
}

/** POST /api/Auth/roles (Etapa 2) */
export interface CreateRoleRequest {
  name: string;
  description: string;
  permissionIds: string[];
}
