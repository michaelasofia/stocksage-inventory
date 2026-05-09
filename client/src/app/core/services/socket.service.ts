import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket;

  constructor() {
    this.socket = io('https://stocksage-inventory.onrender.com', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000
    });
  }

  on(eventName: string, callback: (data?: any) => void): void {
    this.socket.on(eventName, callback);
  }

  off(eventName: string): void {
    this.socket.off(eventName);
  }

  emit(eventName: string, data?: any): void {
    this.socket.emit(eventName, data);
  }
}