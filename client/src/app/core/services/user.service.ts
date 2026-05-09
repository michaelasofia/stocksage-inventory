import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private API = 'https://stocksage-inventory.onrender.com/api/users';

  constructor(private http: HttpClient) {}

  private getHeaders() {
   const token = sessionStorage.getItem('token') || '';

    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }

  getUsers() {
    return this.http.get<any[]>(this.API, this.getHeaders());
  }

  deleteUser(id: string) {
    return this.http.delete<any>(`${this.API}/${id}`, this.getHeaders());
  }
}