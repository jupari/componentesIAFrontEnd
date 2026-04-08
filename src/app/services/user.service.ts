import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { UserListItem, CreateUserRequest } from '../models/user.model';
import { SILENT_REQUEST } from '../core/interceptors/api.interceptor';
import { UserRole } from '../models/auth.model';

const USERS_KEY = 'ledger_users';

/** Shape returned by GET /api/Auth/users */
interface UserApiItem {
  id: string;
  userName: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  roles: string[];
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private silentCtx = new HttpContext().set(SILENT_REQUEST, true);

  // ── Read ─────────────────────────────────────────────────────────────────

  getUsers(): Observable<UserListItem[]> {
    return this.http.get<UserApiItem[]>('/api/Auth/users', { context: this.silentCtx }).pipe(
      map(items => items.map(u => this.mapUser(u))),
      tap(users => localStorage.setItem(USERS_KEY, JSON.stringify(users))),
      catchError(() => of(this.loadUsersSync()))
    );
  }

  loadUsersSync(): UserListItem[] {
    return this.loadUsers();
  }

  // ── Write (real API calls) ───────────────────────────────────────────────

  /** POST /api/Auth/register */
  registerUser(req: CreateUserRequest): Observable<void> {
    return this.http.post<void>('/api/Auth/register', req).pipe(
      tap(() => {
        const newUser: UserListItem = {
          id:        crypto.randomUUID(),
          userName:  req.userName,
          email:     req.email,
          name:      req.userName,
          role:      'viewer',
          createdAt: new Date().toISOString(),
          isActive:  true
        };
        this.saveUser(newUser);
      })
    );
  }

  /** POST /api/Auth/assign-role?userId=&roleId= */
  assignRole(userId: string, roleId: string): Observable<void> {
    return this.http.post<void>(
      `/api/Auth/assign-role?userId=${userId}&roleId=${roleId}`,
      {}
    ).pipe(
      tap(() => this.updateUserRoleInCache(userId, roleId))
    );
  }

  /** PATCH /api/Auth/users/{userId}/status */
  setUserStatus(userId: string, isActive: boolean): Observable<void> {
    return this.http.patch<void>(
      `/api/Auth/users/${userId}/status`,
      { isActive }
    ).pipe(
      tap(() => {
        const users = this.loadUsers();
        const user = users.find(u => u.id === userId);
        if (user) {
          user.isActive = isActive;
          localStorage.setItem(USERS_KEY, JSON.stringify(users));
        }
      })
    );
  }

  // ── localStorage helpers ─────────────────────────────────────────────────

  private mapUser(u: UserApiItem): UserListItem {
    return {
      id:        u.id,
      userName:  u.userName,
      email:     u.email,
      name:      u.userName,
      role:      (u.roles[0]?.toLowerCase() as UserRole) ?? 'viewer',
      createdAt: u.createdAt,
      isActive:  u.isActive
    };
  }

  private loadUsers(): UserListItem[] {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as UserListItem[];
    } catch { return []; }
  }

  private saveUser(user: UserListItem): void {
    const users = this.loadUsers();
    if (!users.find(u => u.email === user.email)) {
      users.unshift(user);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  }

  private updateUserRoleInCache(userId: string, roleId: string): void {
    const users = this.loadUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
      user.roleId = roleId;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  }
}

