import { Injectable, effect } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { SocketService } from './socket-service';

export interface Notification {
  id?: string;
  type: string;
  title: string;
  message: string;
  amount?: number;
  newBalance?: number;
  reason?: string;
  childName?: string;
  requestId?: string;
}

export interface ToastConfig {
  header: string;
  message: string;
  duration: number;
  position: 'top' | 'middle' | 'bottom';
  color: string;
  icon?: string;
  cssClass?: string;
  buttons?: Array<{ text: string; role?: string; handler?: () => void }>;
}

@Injectable({
  providedIn: 'root'
})
export class ChildNotificationService {
  private lastNotificationCount = 0;
  private readonly TOAST_DURATION = 4000;
  private readonly TOAST_POSITION = 'top';
  private readonly TOAST_CSS_CLASS = 'custom-toast';

  private readonly notificationConfig: Record<string, { color: string; icon: string }> = {
    request_approved: { color: 'success', icon: 'checkmark-circle' },
    request_rejected: { color: 'danger', icon: 'close-circle' },
    allowance: { color: 'primary', icon: 'cash' },
    budget_updated: { color: 'warning', icon: 'wallet' },
    default: { color: 'medium', icon: 'notifications' }
  };

  constructor(
    private toastController: ToastController,
    private socketService: SocketService
  ) {
    this.setupNotificationEffect();
  }

  init(userId: string): void {
    if (!userId) {
      console.error('Invalid userId provided');
      return;
    }
    this.socketService.connect(userId);
  }

  private setupNotificationEffect(): void {
    effect(() => {
      const notifications = this.socketService.notifications();
      const currentCount = notifications.length;

      if (currentCount > this.lastNotificationCount && notifications.length > 0) {
        this.handleNotification(notifications[0]).catch(error => {
          console.error('Error handling notification:', error);
        });
      }

      this.lastNotificationCount = currentCount;
    });
  }

  private async handleNotification(notification: Notification): Promise<void> {
    if (!notification) return;

    const config = this.notificationConfig[notification.type] || this.notificationConfig['default'];
    await this.showToast({
      header: notification.title,
      message: this.formatMessage(notification),
      duration: this.TOAST_DURATION,
      position: this.TOAST_POSITION,
      color: config.color,
      icon: config.icon,
      cssClass: this.TOAST_CSS_CLASS,
      buttons: [{ text: 'Dismiss', role: 'cancel' }]
    });
  }

  private formatMessage(notification: Notification): string {
    const parts: string[] = [notification.message];

    if (notification.amount !== undefined) {
      parts.push(`Amount: $${notification.amount.toFixed(2)}`);
    }
    if (notification.newBalance !== undefined) {
      parts.push(`New Balance: $${notification.newBalance.toFixed(2)}`);
    }
    if (notification.reason) {
      parts.push(`Reason: ${notification.reason}`);
    }

    return parts.join('\n');
  }

  private async showToast(config: ToastConfig): Promise<void> {
    try {
      const toast = await this.toastController.create(config);
      await toast.present();
    } catch (error) {
      console.error('Failed to show toast:', error);
    }
  }

  destroy(): void {
    this.socketService.disconnect();
  }
}