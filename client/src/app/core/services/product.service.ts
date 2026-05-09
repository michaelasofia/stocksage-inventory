import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private API = 'https://stocksage-inventory.onrender.com/api/products';

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = sessionStorage.getItem('token') || '';

    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }

  getProducts() {
    return this.http.get<any>(this.API, this.getHeaders());
  }

  createProduct(data: any) {
    return this.http.post<any>(this.API, data, this.getHeaders());
  }

  updateProduct(id: string, data: any) {
    return this.http.put<any>(`${this.API}/${id}`, data, this.getHeaders());
  }

  deleteProduct(id: string) {
    return this.http.delete<any>(`${this.API}/${id}`, this.getHeaders());
  }
}