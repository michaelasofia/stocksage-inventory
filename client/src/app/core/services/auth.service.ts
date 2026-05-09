import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private API = 'https://stocksage-inventory.onrender.com/api/auth';

  constructor(private http: HttpClient, private router: Router) {}

  login(data: any) {
    return this.http.post<any>(`${this.API}/login`, data);
  }

  register(data: any) {
    return this.http.post<any>(`${this.API}/register`, data);
  }

  saveUser(res: any): void {
    sessionStorage.setItem('token', res.token);
    sessionStorage.setItem('userId', res.user.id);
    sessionStorage.setItem('name', res.user.name);
    sessionStorage.setItem('email', res.user.email);
    sessionStorage.setItem('role', res.user.role);
  }

  getToken(): string {
    return sessionStorage.getItem('token') || '';
  }

  getName(): string {
    return sessionStorage.getItem('name') || '';
  }

  getRole(): string {
    return sessionStorage.getItem('role') || '';
  }

  isLoggedIn(): boolean {
    return !!sessionStorage.getItem('token');
  }

  logout(): void {
    sessionStorage.clear();
    this.router.navigateByUrl('/');
  }
}