import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { AuthResponse, User } from './models';

const TOKEN_KEY = 'comptoir.token';
const USER_KEY = 'comptoir.user';

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly _token = signal<string | null>(read<string>(TOKEN_KEY));
  private readonly _user = signal<User | null>(read<User>(USER_KEY));

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, { email, password }).pipe(tap((r) => this.store(r)));
  }

  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, { fullName, email, password })
      .pipe(tap((r) => this.store(r)));
  }

  updateProfile(data: { fullName: string; phone: string; address: string }): Observable<User> {
    return this.http.put<User>(`${API_URL}/auth/me`, data).pipe(tap((u) => this.setUser(u)));
  }

  logout(redirect = true): void {
    this._token.set(null);
    this._user.set(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      /* stockage indisponible */
    }
    if (redirect) this.router.navigateByUrl('/');
  }

  private store(r: AuthResponse): void {
    this._token.set(r.token);
    try {
      localStorage.setItem(TOKEN_KEY, JSON.stringify(r.token));
    } catch {
      /* stockage indisponible */
    }
    this.setUser(r.user);
  }

  private setUser(u: User): void {
    this._user.set(u);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(u));
    } catch {
      /* stockage indisponible */
    }
  }
}
