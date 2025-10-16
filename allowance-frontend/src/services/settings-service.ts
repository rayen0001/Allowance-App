import { Injectable, Inject, Renderer2, RendererFactory2 } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject } from 'rxjs';
import { DOCUMENT } from '@angular/common';
import { TranslocoService } from '@ngneat/transloco';

export interface AppSettings {
  pinEnabled: boolean;
  pinCode: string | null;
  language: 'en' | 'fr' | 'ar';
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  lockTimer: 'immediate' | '1min' | '5min' | '15min' | 'never';
  currency: string;
}

export interface UserInfo {
  id:string;
  name: string;
  linkCode: string;
  role:string;
}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private readonly SETTINGS_KEY = 'app_settings';
  private readonly USER_KEY = 'user';
  private readonly DEFAULT_SETTINGS: AppSettings = {
    pinEnabled: false,
    pinCode: null,
    language: 'en',
    theme: 'system',
    notifications: true,
    lockTimer: '5min',
    currency: '$'
  };

  private readonly DEFAULT_USER: UserInfo = {
    id:'',
    name: '',
    linkCode: '',
    role:''
  };

  private readonly rtlLanguages = ['ar', 'he', 'fa'];
  private settingsSubject = new BehaviorSubject<AppSettings>(this.DEFAULT_SETTINGS);
  private userInfoSubject = new BehaviorSubject<UserInfo>(this.DEFAULT_USER);
  public settings$ = this.settingsSubject.asObservable();
  public userInfo$ = this.userInfoSubject.asObservable();

  private renderer: Renderer2;

  constructor(
    private transloco: TranslocoService,
    private rendererFactory: RendererFactory2,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.renderer = this.rendererFactory.createRenderer(null, null);
    this.loadSettings();
    this.loadUserInfo();
  }

  /** Load persisted settings from Preferences */
  async loadSettings(): Promise<AppSettings> {
    try {
      const { value } = await Preferences.get({ key: this.SETTINGS_KEY });

      if (value) {
        const settings: AppSettings = JSON.parse(value);
        this.settingsSubject.next(settings);
        this.applyTheme(settings.theme);
        this.applyLanguage(settings.language);
        return settings;
      }

      this.applyTheme(this.DEFAULT_SETTINGS.theme);
      this.applyLanguage(this.DEFAULT_SETTINGS.language);
      return this.DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Error loading settings:', error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /** Load persisted user info from Preferences */
  async loadUserInfo(): Promise<UserInfo> {
    try {
      const { value } = await Preferences.get({ key: this.USER_KEY });

      if (value) {
        const userInfo: UserInfo = JSON.parse(value);
        this.userInfoSubject.next(userInfo);
        return userInfo;
      }

      return this.DEFAULT_USER;
    } catch (error) {
      console.error('Error loading user info:', error);
      return this.DEFAULT_USER;
    }
  }

  /** Save settings and apply changes immediately */
  async saveSettings(settings: Partial<AppSettings>): Promise<void> {
    try {
      const currentSettings = this.settingsSubject.value;
      const updatedSettings = { ...currentSettings, ...settings };

      await Preferences.set({
        key: this.SETTINGS_KEY,
        value: JSON.stringify(updatedSettings)
      });

      this.settingsSubject.next(updatedSettings);

      if (settings.theme) {
        this.applyTheme(settings.theme);
      }

      if (settings.language) {
        this.applyLanguage(settings.language);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  /** Save user info */
  async saveUserInfo(userInfo: Partial<UserInfo>): Promise<void> {
    try {
      const currentUserInfo = this.userInfoSubject.value;
      const updatedUserInfo = { ...currentUserInfo, ...userInfo };

      await Preferences.set({
        key: this.USER_KEY,
        value: JSON.stringify(updatedUserInfo)
      });

      this.userInfoSubject.next(updatedUserInfo);
    } catch (error) {
      console.error('Error saving user info:', error);
    }
  }

  /** Apply theme to the document */
  private applyTheme(theme: 'light' | 'dark' | 'system'): void {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    const isDark = theme === 'dark' || (theme === 'system' && prefersDark.matches);
    document.body.classList.toggle('dark', isDark);
  }

  /** Apply language and switch text direction */
  private applyLanguage(lang: string): void {
    this.transloco.setActiveLang(lang);

    const dir = this.rtlLanguages.includes(lang) ? 'rtl' : 'ltr';
    this.renderer.setAttribute(this.document.body, 'dir', dir);
    this.renderer.setAttribute(this.document.documentElement, 'lang', lang);
  }

  /** Switch language manually */
  async switchLanguage(lang: 'en' | 'fr' | 'ar'): Promise<void> {
    await this.saveSettings({ language: lang });
  }

  /** Toggle between Arabic and English */
  async toggleLanguage(): Promise<void> {
    const current = this.settingsSubject.value.language;
    const next = current === 'ar' ? 'en' : 'ar';
    await this.switchLanguage(next);
  }

  /** Set PIN */
  async setPinCode(pinCode: string): Promise<void> {
    await this.saveSettings({ pinCode, pinEnabled: true });
  }

  /** Disable PIN */
  async disablePin(): Promise<void> {
    await this.saveSettings({ pinEnabled: false, pinCode: null });
  }

  /** Verify PIN */
  async verifyPin(pinCode: string): Promise<boolean> {
    const settings = this.settingsSubject.value;
    return settings.pinCode === pinCode;
  }

  /** Check if PIN enabled */
  isPinEnabled(): boolean {
    return this.settingsSubject.value.pinEnabled;
  }

  /** Get current settings snapshot */
  getCurrentSettings(): AppSettings {
    return this.settingsSubject.value;
  }

  /** Get current user info snapshot */
  getCurrentUserInfo(): UserInfo {
    return this.userInfoSubject.value;
  }

  /** Clear everything */
  async clearAllSettings(): Promise<void> {
    await Preferences.remove({ key: this.SETTINGS_KEY });
    await Preferences.remove({ key: this.USER_KEY });
    this.settingsSubject.next(this.DEFAULT_SETTINGS);
    this.userInfoSubject.next(this.DEFAULT_USER);
    this.applyTheme(this.DEFAULT_SETTINGS.theme);
    this.applyLanguage(this.DEFAULT_SETTINGS.language);
  }
}