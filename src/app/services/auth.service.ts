import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthToken, LoginRequest, User } from '../models/auth.model';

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

  constructor(private router: Router) {}

  login(request: LoginRequest): boolean {
    // Mock auth — replace with HTTP call when backend is ready
    if (request.email && request.password.length >= 6) {
      const mockToken: AuthToken = {
        access_token: 'mock.jwt.token',
        token_type: 'Bearer',
        expires_in: 3600
      };
      const mockUser: User = {
        id: '1',
        email: request.email,
        name: request.email.split('@')[0],
        role: 'admin'
      };
      localStorage.setItem(TOKEN_KEY, mockToken.access_token);
      localStorage.setItem(USER_KEY, JSON.stringify(mockUser));
      this._token.set(mockToken.access_token);
      this._user.set(mockUser);
      return true;
    }
    return false;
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

  private loadUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as User; }
    catch { return null; }
  }
}
