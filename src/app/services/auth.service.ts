import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';
import { LoginRequest, User } from '../models/auth.model';
import { ToastService } from './toast.service';

const TOKEN_KEY = 'ledger_token';
const USER_KEY  = 'ledger_user';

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
   * The backend responds with a raw JWT string.
   */
  login(request: LoginRequest) {
    return this.http.post('/api/Auth/login', request, { responseType: 'text' }).pipe(
      tap(token => {
        const user = this.decodeJwt(token);
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this._token.set(token);
        this._user.set(user);
      }),
      map(() => true),
      catchError(err => {
        const msg = err?.error?.detail ?? err?.error ?? 'Invalid credentials';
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

  /** Decode JWT claims without a library using atob */
  private decodeJwt(token: string): User {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return {
        id:    payload.sub ?? payload.nameid ?? payload.userId ?? '',
        email: payload.email ?? payload.unique_name ?? '',
        name:  payload.given_name ?? payload.name ?? payload.email?.split('@')[0] ?? 'User',
        role:  (payload.role ?? payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ?? 'viewer') as User['role']
      };
    } catch {
      return { id: '', email: '', name: 'User', role: 'viewer' };
    }
  }

  private loadUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as User; }
    catch { return null; }
  }
}
