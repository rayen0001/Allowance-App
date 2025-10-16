import { Injectable, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AlertController } from '@ionic/angular';
import { SocketService, Notification } from './socket-service';
import { environment } from '../environments/environment';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ParentNotificationService {
  private lastNotificationCount = 0;

  constructor(
    private alertController: AlertController,
    private socketService: SocketService,
    private http: HttpClient
  ) {
    // Watch for new notifications
    effect(() => {
      const notifications = this.socketService.notifications();
      const currentCount = notifications.length;

      if (currentCount > this.lastNotificationCount && notifications.length > 0) {
        const latestNotification = notifications[0];
        this.handleNotification(latestNotification);
      }

      this.lastNotificationCount = currentCount;
    });
  }

  init(userId: string): void {
    this.socketService.connect(userId);
  }

  private async handleNotification(notification: Notification): Promise<void> {
    switch (notification.type) {
      case 'money_request':
        await this.showMoneyRequestAlert(notification);
        break;
      default:
        await this.showInfoAlert(notification);
        break;
    }
  }

  private async showMoneyRequestAlert(notification: Notification): Promise<void> {
    const alert = await this.alertController.create({
      header: '💰 Money Request',
      subHeader: notification.childName,
      message: `Amount: $${notification.amount}\nReason: ${notification.reason || 'No reason provided'}`,
      buttons: [
        {
          text: 'Reject',
          role: 'cancel',
          cssClass: 'alert-button-cancel',
          handler: () => this.handleRequestAction(notification.requestId!, 'reject')
        },
        {
          text: 'Approve',
          cssClass: 'alert-button-confirm',
          handler: () => this.handleRequestAction(notification.requestId!, 'approve')
        }
      ],
      cssClass: 'money-request-alert',
      backdropDismiss: false
    });

    await alert.present();
  }

  private async showInfoAlert(notification: Notification): Promise<void> {
    const alert = await this.alertController.create({
      header: notification.title,
      message: notification.message,
      buttons: ['OK']
    });

    await alert.present();
  }

  private async handleRequestAction(requestId: string, action: 'approve' | 'reject'): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      const url = `${environment.apiUrl}/api/parent/requests/${requestId}/${action}`;
      
      await firstValueFrom(
        this.http.post(url, {}, { headers: { 'x-auth-token': token || '' } })
      );

      const message = action === 'approve' 
        ? '✅ Request approved successfully' 
        : '❌ Request rejected';
      
      await this.showToast(message, action === 'approve' ? 'success' : 'warning');
      
      // Remove this notification
      this.socketService.removeNotification(0);
      
    } catch (error: any) {
      console.error('Error handling request:', error);
      await this.showToast(error.error?.msg || 'Failed to process request', 'danger');
    }
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = document.createElement('ion-toast');
    toast.message = message;
    toast.duration = 2500;
    toast.color = color;
    toast.position = 'top';
    document.body.appendChild(toast);
    await toast.present();
  }

  destroy(): void {
    this.socketService.disconnect();
  }
}
