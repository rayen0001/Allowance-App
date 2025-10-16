import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, from } from 'rxjs';
import { catchError, tap, switchMap } from 'rxjs/operators';
import { User, AuthResponse } from '../models';
import { Preferences } from '@capacitor/preferences';
import { Route, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient,private router: Router

  ) {}

  // ----------------- Auth API -----------------
  login(email: string, password: string): Observable<AuthResponse> {
    console.log("Login request initiated");
    
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap(response => {
          // Save session after successful login
          this.saveSession(response.user, response.token);
        }),
        catchError(this.handleError)
      );
  }

  signup(
    name: string,
    email: string,
    password: string,
    role: 'parent' | 'child',
    linkCode?: string
  ): Observable<AuthResponse> {
    const body: any = { name, email, password, role };
    
    // Only include linkCode if provided (required for child role)
    if (linkCode) {
      body.linkCode = linkCode;
    }
    
    return this.http.post<AuthResponse>(`${this.apiUrl}/signup`, body)
      .pipe(
        tap(response => {
          // Save session after successful signup
          this.saveSession(response.user, response.token);
        }),
        catchError(this.handleError)
      );
  }

  // ----------------- Token & Session -----------------
  async getToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: 'token' });
    return value;
  }

  getToken$(): Observable<string | null> {
    return from(this.getToken());
  }

  async saveSession(user: User, token: string): Promise<void> {
    await Preferences.set({ key: 'token', value: token });
    await Preferences.set({ key: 'user', value: JSON.stringify(user) });
  }

  async logout(): Promise<void> {
    await Preferences.remove({ key: 'token' });
    await Preferences.remove({ key: 'user' });
    this.router.navigateByUrl("/");
  }

  logout$(): Observable<void> {
    return from(this.logout());
  }

  async getUser(): Promise<User | null> {
    const { value } = await Preferences.get({ key: 'user' });
    return value ? JSON.parse(value) : null;
  }

  getUser$(): Observable<User | null> {
    return from(this.getUser());
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  }

  isAuthenticated$(): Observable<boolean> {
    return from(this.isAuthenticated());
  }

  async isParent(): Promise<boolean> {
    const user = await this.getUser();
    return user?.role === 'parent';
  }

  async isChild(): Promise<boolean> {
    const user = await this.getUser();
    return user?.role === 'child';
  }

  // ----------------- Error Handling -----------------
  private handleError(error: any): Observable<never> {
    console.error('Auth API error:', error);
    
    // Extract error message from backend response
    let errorMessage = 'Authentication failed';
    
    if (error.error?.msg) {
      errorMessage = error.error.msg;
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}