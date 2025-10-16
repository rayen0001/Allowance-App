import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonToggle, IonSelect, IonSelectOption, IonIcon, IonItemDivider, IonNote, IonButtons, IonBackButton, IonAlert, IonModal, IonButton, IonInput } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { lockClosedOutline, languageOutline, contrastOutline, notificationsOutline, cashOutline, trashOutline, shieldCheckmarkOutline, backspaceOutline, timerOutline,personOutline,exitOutline } from 'ionicons/icons';
import { AppSettings, SettingsService, UserInfo } from 'src/services/settings-service';
import { AuthService } from 'src/services/auth-service';
import { OverlayEventDetail } from '@ionic/core';
import { Clipboard } from '@capacitor/clipboard';
import { ToastController } from '@ionic/angular';
@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonToggle, IonSelect, IonSelectOption, IonIcon, IonItemDivider, IonNote, IonButtons, IonBackButton, IonAlert, IonModal, IonButton, IonInput]
})
export class SettingsPage implements OnInit {
  settings: AppSettings = {
    pinEnabled: false,
    pinCode: null,
    language: 'en',
    theme: 'system',
    notifications: true,
    lockTimer: '5min',
    currency: '$'
  };
  userInfo: UserInfo = {
    id:'',
    name: '',
    linkCode: '',
    role:''
  };
  showPinModal = false;
  showUserInfoModal = false;
  pinInput = '';
  confirmPinInput = '';
  pinStep: 'enter' | 'confirm' = 'enter';

  languages = [
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
    { value: 'ar', label: 'العربية' }
  ];

  themes = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' }
  ];

  lockTimers = [
    { value: 'immediate', label: 'Immediate' },
    { value: '1min', label: '1 Minute' },
    { value: '5min', label: '5 Minutes' },
    { value: '15min', label: '15 Minutes' },
    { value: 'never', label: 'Never' }
  ];

  currencies = [
    { value: '$', label: 'USD ($)' },
    { value: '€', label: 'EUR (€)' },
    { value: 'د.ت', label: 'TND (د.ت)' },
    { value: '£', label: 'GBP (£)' }
  ];

  alertButtons: any[] = [];

  constructor(
    private settingsService: SettingsService,
    private authservice:AuthService,
    private toastController: ToastController,
    private translocoService: TranslocoService,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      lockClosedOutline, languageOutline, contrastOutline,
      notificationsOutline, cashOutline, trashOutline,
      shieldCheckmarkOutline, backspaceOutline, timerOutline,personOutline,exitOutline
    });
  }

  ngOnInit() {
    // Get initial settings and user info immediately
    const currentSettings = this.settingsService.getCurrentSettings();
    const currentUserInfo = this.settingsService.getCurrentUserInfo();
    console.log(this.userInfo.role);
    
    this.settings = { ...currentSettings };
    this.userInfo = { ...currentUserInfo };

    // Subscribe to settings updates
    this.settingsService.settings$
      .subscribe(settings => {
        this.settings = { ...settings };
        setTimeout(() => {
          this.cdr.markForCheck();
        }, 0);
      });

    // Subscribe to user info updates
    this.settingsService.userInfo$
      .subscribe(userInfo => {
        this.userInfo = { ...userInfo };
        setTimeout(() => {
          this.cdr.markForCheck();
        }, 0);
      });

    // Subscribe to translation changes for alert buttons
    this.translocoService
      .selectTranslateObject('settings.clear.alert')
      .subscribe(alertTranslations => {
        this.alertButtons = [
          {
            text: alertTranslations.cancel,
            role: 'cancel',
            handler: () => console.log('Clear canceled'),
          },
          {
            text: alertTranslations.confirm,
            role: 'confirm',
            handler: async () => {
              await this.settingsService.clearAllSettings();
              console.log('All data cleared!');
            },
          },
        ];
      });
  }
logout(){
  this.authservice.logout();
}
  onPinToggle(event: any) {
    console.log('Pin toggle:', event.detail.checked);
    if (event.detail.checked) {
      this.showPinModal = true;
      this.cdr.detectChanges();
    } else {
      this.settingsService.disablePin();
      this.showPinModal = false;
      this.cdr.detectChanges();
    }
  }
async copyLinkCode() {
    await Clipboard.write({ string: this.userInfo.linkCode });

    const toast = await this.toastController.create({
      message: 'Link code copied to clipboard!',
      duration: 1500,
      position: 'bottom',
      color: 'success'
    });

    await toast.present();
  }
  onPinDigitInput(digit: string) {
    try {
      if (this.pinStep === 'enter') {
        if (this.pinInput.length < 6) {
          this.pinInput += digit;
          if (this.pinInput.length === 6) {
            setTimeout(() => {
              this.pinStep = 'confirm';
              this.cdr.detectChanges();
            }, 300);
          }
        }
      } else {
        if (this.confirmPinInput.length < 6) {
          this.confirmPinInput += digit;
          if (this.confirmPinInput.length === 6) {
            setTimeout(() => this.verifyAndSavePin(), 300);
          }
        }
      }
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error in onPinDigitInput:', error);
    }
  }

  onPinBackspace() {
    try {
      if (this.pinStep === 'enter') {
        this.pinInput = this.pinInput.slice(0, -1);
      } else {
        this.confirmPinInput = this.confirmPinInput.slice(0, -1);
      }
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error in onPinBackspace:', error);
    }
  }

  async verifyAndSavePin() {
    try {
      if (this.pinInput === this.confirmPinInput) {
        await this.settingsService.setPinCode(this.pinInput);
        this.closePinModal();
      } else {
        this.confirmPinInput = '';
        alert(this.translocoService.translate('settings.pin.mismatch'));
        this.pinStep = 'enter';
        this.pinInput = '';
        this.cdr.detectChanges();
      }
    } catch (error) {
      console.error('Error in verifyAndSavePin:', error);
      alert(this.translocoService.translate('settings.pin.error'));
    }
  }

  closePinModal() {
    this.showPinModal = false;
    this.pinInput = '';
    this.confirmPinInput = '';
    this.pinStep = 'enter';
    this.cdr.detectChanges();
  }

  async onLanguageChange(event: any) {
    try {
      await this.settingsService.saveSettings({ language: event.detail.value });
    } catch (error) {
      console.error('Error in onLanguageChange:', error);
    }
  }

  async onThemeChange(event: any) {
    try {
      await this.settingsService.saveSettings({ theme: event.detail.value });
    } catch (error) {
      console.error('Error in onThemeChange:', error);
    }
  }

  async onLockTimerChange(event: any) {
    try {
      await this.settingsService.saveSettings({ lockTimer: event.detail.value });
    } catch (error) {
      console.error('Error in onLockTimerChange:', error);
    }
  }

  async onCurrencyChange(event: any) {
    try {
      await this.settingsService.saveSettings({ currency: event.detail.value });
    } catch (error) {
      console.error('Error in onCurrencyChange:', error);
    }
  }

  async onNotificationsToggle(event: any) {
    try {
      await this.settingsService.saveSettings({ notifications: event.detail.checked });
    } catch (error) {
      console.error('Error in onNotificationsToggle:', error);
    }
  }

  openUserInfoModal() {
    this.showUserInfoModal = true;
    this.cdr.detectChanges();
  }

  closeUserInfoModal() {
    this.showUserInfoModal = false;
    this.cdr.detectChanges();
  }

  onAlertDismiss(event: CustomEvent<OverlayEventDetail>) {
    console.log(`Alert dismissed with role: ${event.detail.role}`);
  }

  getPinDots(length: number): string[] {
    return Array(length).fill('•');
  }
}