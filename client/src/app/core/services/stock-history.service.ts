import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class StockHistoryService {
  private API = 'https://stocksage-inventory.onrender.com/api/stock-history';

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = sessionStorage.getItem('token') || '';

    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }

  getHistory() {
    return this.http.get<any[]>(this.API, this.getHeaders());
  }
}