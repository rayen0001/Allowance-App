// services/socket.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../environments/environment';

export interface Notification {
  type: string;
  title: string;
  message: string;
  amount?: number;
  newBalance?: number;
  reason?: string;
  childName?: string;
  childId?: string;
  requestId?: string;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket | null = null;
  
  // Signals for reactive state
  isConnected = signal<boolean>(false);
  notifications = signal<Notification[]>([]);
  
  // Computed signal for notification count
  notificationCount = computed(() => this.notifications().length);

  constructor() {}

  connect(userId: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(environment.socketUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.isConnected.set(true);
      this.socket?.emit('join', userId);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected.set(false);
    });

    this.socket.on('notification', (notification: Notification) => {
      console.log('New notification:', notification);
      this.notifications.update(current => [notification, ...current]);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected.set(false);
    }
  }

  clearNotifications(): void {
    this.notifications.set([]);
  }

  removeNotification(index: number): void {
    this.notifications.update(current => 
      current.filter((_, i) => i !== index)
    );
  }
}