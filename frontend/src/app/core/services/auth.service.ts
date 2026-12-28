import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, UserRole } from '../models/types';

interface AuthResponse {
  token: string;
  user: User;
}

const TOKEN_KEY = 'agentguard_token';
const USER_KEY = 'agentguard_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _token = signal<string | null>(this.readStorage(TOKEN_KEY));
  private readonly _user = signal<User | null>(this.readUserStorage());

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._token() && this._user()));
  readonly isAdmin = computed(() => this._user()?.role === 'admin');
  readonly canApprove = computed(() => {
    const role = this._user()?.role;
    return role === 'admin' || role === 'approver';
  });

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, { email, password })
      .pipe(tap((res) => this.persistSession(res.token, res.user)));
  }

  register(payload: { name: string; email: string; password: string; role: UserRole }) {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/auth/register`, payload)
      .pipe(tap((res) => this.persistSession(res.token, res.user)));
  }

  refreshMe() {
    return this.http.get<{ user: User }>(`${environment.apiBaseUrl}/auth/me`).pipe(
      tap((res) => {
        this._user.set(res.user);
        this.writeStorage(USER_KEY, JSON.stringify(res.user));
      })
    );
  }

  logout(redirect = true) {
    this._token.set(null);
    this._user.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  private persistSession(token: string, user: User) {
    this._token.set(token);
    this._user.set(user);
    this.writeStorage(TOKEN_KEY, token);
    this.writeStorage(USER_KEY, JSON.stringify(user));
  }

  private readStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore storage quota errors
    }
  }

  private readUserStorage(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
