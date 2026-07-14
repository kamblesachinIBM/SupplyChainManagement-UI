import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface AuthDto {
  token: string;
  username: string;
  email: string;
  role: string;
  expiresAt: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly API = 'https://localhost:7086/api/auth';
  private readonly TOKEN_KEY = 'sc_token';
  private readonly USER_KEY = 'sc_user';

  login(username: string, password: string): Observable<AuthDto> {
    return this.http.post<AuthDto>(`${this.API}/login`, { username, password }).pipe(
      tap(resp => this.storeAuth(resp))
    );
  }

  register(username: string, email: string, password: string, role = 'Viewer'): Observable<AuthDto> {
    return this.http.post<AuthDto>(`${this.API}/register`, { username, email, password, role }).pipe(
      tap(resp => this.storeAuth(resp))
    );
  }

  private storeAuth(dto: AuthDto): void {
    localStorage.setItem(this.TOKEN_KEY, dto.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(dto));
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getUser(): AuthDto | null {
    const s = localStorage.getItem(this.USER_KEY);
    return s ? JSON.parse(s) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}
