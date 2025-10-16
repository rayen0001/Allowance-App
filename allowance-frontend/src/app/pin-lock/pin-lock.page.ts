import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { lockClosedOutline, backspaceOutline } from 'ionicons/icons';
import { SettingsService } from 'src/services/settings-service';
import { TranslocoModule } from '@ngneat/transloco';
import { Preferences } from '@capacitor/preferences';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-pin-lock',
  templateUrl: './pin-lock.page.html',
  styleUrls: ['./pin-lock.page.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, IonIcon, TranslocoModule]
})
export class PinLockPage implements OnInit {
  pinInput = '';
  isError = false;

  constructor(
    private settingsService: SettingsService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController
  ) {
    addIcons({ lockClosedOutline, backspaceOutline });
  }

  ngOnInit() {
    if (!this.settingsService.isPinEnabled()) {
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';
      this.router.navigateByUrl(returnUrl);
    }
  }

  onPinDigitInput(digit: string) {
    if (this.pinInput.length < 6) {
      this.pinInput += digit;
      this.isError = false;

      if (this.pinInput.length === 6) {
        setTimeout(() => {
          this.verifyPin();
        }, 200);
      }
    }
  }

  onPinBackspace() {
    this.pinInput = this.pinInput.slice(0, -1);
    this.isError = false;
  }

  async verifyPin() {
    const isValid = await this.settingsService.verifyPin(this.pinInput);

    if (isValid) {
      // Reset lock timer
      await Preferences.set({ key: 'lastUnlockTimestamp', value: Date.now().toString() });
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';
      this.router.navigateByUrl(returnUrl);
    } else {
      this.isError = true;
      this.pinInput = '';
      await this.showToast('Invalid PIN, please try again', 'danger');
      setTimeout(() => {
        this.isError = false;
      }, 500);
    }
  }

  async showToast(message: string, color: string): Promise<void> {
    try {
      const toast = await this.toastController.create({
        message,
        duration: 3000,
        position: 'top',
        color,
        cssClass: 'custom-toast'
      });
      await toast.present();
    } catch (error) {
      console.error('Failed to show toast:', error);
    }
  }

  getPinDots(length: number): string[] {
    return Array(length).fill('•');
  }
}