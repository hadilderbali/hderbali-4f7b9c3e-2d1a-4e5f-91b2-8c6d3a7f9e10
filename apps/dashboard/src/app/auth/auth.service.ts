import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
}

export interface JwtPayload {
  sub: number;
  role: string;
  orgId: number;
  exp: number;
  iat: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = environment.apiUrl;
  private currentUserRole$ = new BehaviorSubject<string | null>(null);

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserRole();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem('auth_token', response.access_token);
        this.decodeAndStoreRole(response.access_token);
      }),
      catchError(this.handleError)
    );
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    this.currentUserRole$.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('auth_token');
    if (!token) return false;
    
    try {
      const payload = this.decodeToken(token);
      if (payload.exp * 1000 < Date.now()) {
        this.logout();
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  getUserRole(): string | null {
    return this.currentUserRole$.value;
  }

  getUserRole$(): Observable<string | null> {
    return this.currentUserRole$.asObservable();
  }

  canModifyTasks(): boolean {
    const role = this.getUserRole();
    return role === 'OWNER' || role === 'ADMIN';
  }

  private decodeToken(token: string): JwtPayload {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  private decodeAndStoreRole(token: string): void {
    try {
      const payload = this.decodeToken(token);
      this.currentUserRole$.next(payload.role);
    } catch (error) {
      console.error('Failed to decode token:', error);
      this.currentUserRole$.next(null);
    }
  }

  private loadUserRole(): void {
    const token = localStorage.getItem('auth_token');
    if (token && this.isAuthenticated()) {
      this.decodeAndStoreRole(token);
    }
  }

  private handleError = (error: HttpErrorResponse) => {
    if (error.status === 401) {
      this.logout();
    }
    return throwError(() => error);
  };
}



