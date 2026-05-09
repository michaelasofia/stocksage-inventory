import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private API = 'https://stocksage-inventory.onrender.com/api/categories';

  constructor(private http: HttpClient) {}

  private headers() {
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`
      })
    };
  }

  getCategories() {
    return this.http.get<any[]>(this.API, this.headers());
  }

  createCategory(data: any) {
    return this.http.post(this.API, data, this.headers());
  }

  updateCategory(id: string, data: any) {
    return this.http.put(`${this.API}/${id}`, data, this.headers());
  }

  deleteCategory(id: string) {
    return this.http.delete(`${this.API}/${id}`, this.headers());
  }
}