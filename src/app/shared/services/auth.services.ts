import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { tap } from 'rxjs';
import { environment } from '../../../environment/environment';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private apiUrl = `${environment.apiUrl}/auth`;

  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => !!this.currentUser());
  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  login(email: string, password: string) {
    return this.http.post<{ user: User; accessToken: string }>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(response => {
        if (this.isBrowser) {
          localStorage.setItem('token', response.accessToken);
        }
        this.currentUser.set(response.user);
      })
    );
  }

  register(data: { email: string; password: string; firstName: string; lastName: string }) {
    return this.http.post<{ user: User; accessToken: string }>(`${this.apiUrl}/register`, data).pipe(
      tap(response => {
        if (this.isBrowser) {
          localStorage.setItem('token', response.accessToken);
        }
        this.currentUser.set(response.user);
      })
    );
  }

  loadCurrentUser() {
    return this.http.get<User>(`${this.apiUrl}/me`).pipe(
      tap(user => this.currentUser.set(user))
    );
  }

  logout() {
    if (this.isBrowser) {
      localStorage.removeItem('token');
    }
    this.currentUser.set(null);
    this.router.navigate(['/']);
  }
}