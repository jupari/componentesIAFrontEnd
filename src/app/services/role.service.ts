import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { RoleDto, CreateRoleRequest } from '../models/role.model';
import { PermissionDto } from '../models/permission.model';
import { SILENT_REQUEST } from '../core/interceptors/api.interceptor';

const ROLES_KEY       = 'ledger_roles';
const PERMISSIONS_KEY = 'ledger_permissions';

/** Fallback permissions in case API is unreachable before first load */
const FALLBACK_PERMISSIONS: PermissionDto[] = [
  { id: '', name: 'view_batches',    description: 'Ver lotes',            category: 'batches' },
  { id: '', name: 'edit_templates',  description: 'Gestionar plantillas', category: 'templates' },
  { id: '', name: 'manage_users',    description: 'Gestionar usuarios',   category: 'users' },
  { id: '', name: 'view_results',    description: 'Ver resultados',       category: 'results' },
  { id: '', name: 'validate',        description: 'Validar extracciones', category: 'results' },
];

@Injectable({ providedIn: 'root' })
export class RoleService {
  private http       = inject(HttpClient);
  private silentCtx  = new HttpContext().set(SILENT_REQUEST, true);

  // ── Read ─────────────────────────────────────────────────────────────────

  getRoles(): Observable<RoleDto[]> {
    return this.http.get<RoleDto[]>('/api/Auth/roles', { context: this.silentCtx }).pipe(
      tap(roles => localStorage.setItem(ROLES_KEY, JSON.stringify(roles))),
      catchError(() => of(this.loadRolesFromCache()))
    );
  }

  getPermissions(): Observable<PermissionDto[]> {
    return this.http.get<PermissionDto[]>('/api/Auth/permissions', { context: this.silentCtx }).pipe(
      tap(perms => localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(perms))),
      catchError(() => of(this.getPermissionsSync()))
    );
  }

  getPermissionsSync(): PermissionDto[] {
    try {
      const stored = JSON.parse(localStorage.getItem(PERMISSIONS_KEY) ?? 'null') as PermissionDto[] | null;
      if (stored && stored.length > 0) return stored;
    } catch { /* ignore */ }
    return FALLBACK_PERMISSIONS;
  }

  // ── Write ────────────────────────────────────────────────────────────────

  /** POST /api/Auth/assign-permission?roleId=&permissionId= */
  assignPermission(roleId: string, permissionId: string): Observable<void> {
    return this.http.post<void>(
      `/api/Auth/assign-permission?roleId=${roleId}&permissionId=${permissionId}`,
      {}
    );
  }

  /** DELETE /api/Auth/roles/{roleId}/permissions/{permId} */
  revokePermission(roleId: string, permissionId: string): Observable<void> {
    return this.http.delete<void>(
      `/api/Auth/roles/${roleId}/permissions/${permissionId}`
    );
  }

  /** POST /api/Auth/roles */
  createRole(req: CreateRoleRequest): Observable<RoleDto> {
    return this.http.post<RoleDto>('/api/Auth/roles', req).pipe(
      tap(role => {
        const roles = this.loadRolesFromCache();
        roles.push(role);
        localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
      })
    );
  }

  /** DELETE /api/Auth/roles/{roleId} */
  deleteRole(roleId: string): Observable<void> {
    return this.http.delete<void>(`/api/Auth/roles/${roleId}`).pipe(
      tap(() => {
        const roles = this.loadRolesFromCache().filter(r => r.id !== roleId);
        localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
      })
    );
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private loadRolesFromCache(): RoleDto[] {
    try {
      const stored = JSON.parse(localStorage.getItem(ROLES_KEY) ?? 'null') as RoleDto[] | null;
      if (stored && stored.length > 0) return stored;
    } catch { /* ignore */ }
    return [];
  }
}

