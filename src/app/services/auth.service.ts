import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';
import { LoginRequest, User } from '../models/auth.model';
import { ToastService } from './toast.service';

const TOKEN_KEY = 'ledger_token';
const USER_KEY  = 'ledger_user';

interface AuthResponseDto {
  token: string;
  expiresAt: string;
  userName: string;
  email: string;
  roles: string[];
  permissions: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _token = signal<string | null>(
    localStorage.getItem(TOKEN_KEY)
  );
  private readonly _user = signal<User | null>(
    this.loadUser()
  );

  readonly isAuthenticated = computed(() => !!this._token());
  readonly currentUser = computed(() => this._user());

  constructor(private router: Router, private http: HttpClient, private toast: ToastService) {}

  /**
   * POST /api/Auth/login
   * Returns true on success, false on failure.
   * Backend responds with AuthResponseDto JSON.
   */
  login(request: LoginRequest) {
    return this.http.post<AuthResponseDto>('/api/Auth/login', request).pipe(
      tap(response => {
        const user = this.mapUser(response);
        localStorage.setItem(TOKEN_KEY, response.token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this._token.set(response.token);
        this._user.set(user);
      }),
      map(() => true),
      catchError(err => {
        const msg = err?.error?.detail ?? err?.error?.message ?? err?.error ?? 'Invalid credentials';
        this.toast.error(typeof msg === 'string' ? msg : 'Login failed');
        return of(false);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this._token();
  }

  /** Map AuthResponseDto → internal User shape */
  private mapUser(response: AuthResponseDto): User {
    const primaryRole = (response.roles?.[0]?.toLowerCase() ?? 'viewer') as User['role'];
    return {
      id:    '',
      email: response.email ?? '',
      name:  response.userName ?? response.email?.split('@')[0] ?? 'User',
      role:  primaryRole
    };
  }

  private loadUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as User; }
    catch { return null; }
  }
}
