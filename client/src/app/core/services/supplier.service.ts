import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private API = 'https://stocksage-inventory.onrender.com/api/suppliers';

  constructor(private http: HttpClient) {}

  private headers() {
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`
      })
    };
  }

  getSuppliers() {
    return this.http.get<any[]>(this.API, this.headers());
  }

  createSupplier(data: any) {
    return this.http.post(this.API, data, this.headers());
  }

  updateSupplier(id: string, data: any) {
    return this.http.put(`${this.API}/${id}`, data, this.headers());
  }

  deleteSupplier(id: string) {
    return this.http.delete(`${this.API}/${id}`, this.headers());
  }
}