import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RealtimeService {
  private socket: Socket;

  constructor() {
    this.socket = io('https://stocksage-inventory.onrender.com'); // Your server URL
  }

  // Admin: Notify when user exports
  onExportNotification(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('export_alert', (data) => observer.next(data));
    });
  }

  // User: Send "Low Stock" message to Admin
  sendMessageToAdmin(message: any) {
    this.socket.emit('low_stock_report', message);
  }

  // Admin: Receive message from user
  onReceiveMessage(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('admin_chat_receive', (data) => observer.next(data));
    });
  }
}