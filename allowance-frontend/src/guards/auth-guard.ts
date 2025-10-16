import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { ToastController } from '@ionic/angular';
import { SettingsService } from 'src/services/settings-service';

export const authGuard: CanActivateFn = async (route, state) => {
  const router = inject(Router);
  const toastController = inject(ToastController);
  const settingsService = inject(SettingsService);

  const LOGIN_ROUTE = '/login';
  const PIN_LOCK_ROUTE = '/pin-lock';
  const TOAST_DURATION = 3000;
  const TOAST_POSITION = 'top';

  async function showToast(message: string, color: string): Promise<void> {
    try {
      const toast = await toastController.create({
        message,
        duration: TOAST_DURATION,
        position: TOAST_POSITION,
        color,
        cssClass: 'custom-toast'
      });
      await toast.present();
    } catch (error) {
      console.error('Failed to show toast:', error);
    }
  }

  try {
    // Check authentication token
    const { value: token } = await Preferences.get({ key: 'token' });

    if (!token) {
      await showToast('Please log in to access this page', 'warning');
      return router.createUrlTree([LOGIN_ROUTE], {
        queryParams: { returnUrl: state.url }
      });
    }

    // Check PIN lock settings
    if (settingsService.isPinEnabled()) {
      const isTimerExpired = await isLockTimerExpired(settingsService);
      if (isTimerExpired) {
        await showToast('Please enter your PIN to continue', 'warning');
        return router.createUrlTree([PIN_LOCK_ROUTE], {
          queryParams: { returnUrl: state.url }
        });
      }
    }

    return true;
  } catch (error) {
    console.error('Error checking authentication or PIN lock:', error);
    await showToast('Authentication error, please log in again', 'danger');
    return router.createUrlTree([LOGIN_ROUTE], {
      queryParams: { returnUrl: state.url }
    });
  }
};

async function isLockTimerExpired(settingsService: SettingsService): Promise<boolean> {
  try {
    const settings = settingsService.getCurrentSettings();
    if (!settings.pinEnabled || settings.lockTimer === 'never') {
      return false;
    }

    if (settings.lockTimer === 'immediate') {
      return true;
    }

    const { value: lastUnlock } = await Preferences.get({ key: 'lastUnlockTimestamp' });
    if (!lastUnlock) {
      return true; // No unlock timestamp, require PIN
    }

    const lastUnlockTime = parseInt(lastUnlock, 10);
    const currentTime = Date.now();
    const lockTimerMinutes = parseLockTimer(settings.lockTimer);
    const lockTimerMs = lockTimerMinutes * 60 * 1000;

    return currentTime - lastUnlockTime > lockTimerMs;
  } catch (error) {
    console.error('Error checking lock timer:', error);
    return true; // Fail safe: require PIN on error
  }
}

function parseLockTimer(lockTimer: string): number {
  const timerMap: Record<string, number> = {
    '1min': 1,
    '5min': 5,
    '15min': 15
  };
  return timerMap[lockTimer] || 5; // Default to 5 minutes
}