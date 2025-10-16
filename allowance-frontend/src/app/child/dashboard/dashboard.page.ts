import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonicModule, ToastController } from '@ionic/angular';
import { TranslocoModule } from '@ngneat/transloco';
import { addIcons } from 'ionicons';
import {
  settingsOutline, chevronForward, handRight, cart,
  arrowDownCircle, arrowUpCircle, receiptOutline, close
} from 'ionicons/icons';
import { ChildService } from '../../../services/child-service';
import { SettingsService } from 'src/services/settings-service';
import { ChildNotificationService } from 'src/services/child-notification-service';
import { Transaction } from '../../../models';

addIcons({
  'settings-outline': settingsOutline,
  'chevron-forward': chevronForward,
  'hand-right': handRight,
  cart: cart,
  'arrow-down-circle': arrowDownCircle,
  'arrow-up-circle': arrowUpCircle,
  'receipt-outline': receiptOutline,
  close: close
});

@Component({
  selector: 'app-child-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule, RouterLink, TranslocoModule]
})
export class ChildDashboardPage implements OnInit, OnDestroy {
  balance = 0;
  isLoading = false;

  isRequestMoneyModalOpen = false;
  isRecordSpendingModalOpen = false;

  requestAmount: number = 0;
  requestReason: string = '';

  spendAmount: number = 0;
  spendDescription: string = '';
  spendCategory: string = '';
  spendNotes: string = '';
  currency!: string;
  userId!: string;
  recentTransactions: Transaction[] = [];

  constructor(
    private router: Router,
    private childService: ChildService,
    private toastController: ToastController,
    private SettingsService: SettingsService,
    private childNotificationService: ChildNotificationService,
  ) { }
  ngOnDestroy(): void {
    this.childNotificationService.destroy();
  }

  ngOnInit() {
    this.loadDashboardData();
    this.currency = this.SettingsService.getCurrentSettings().currency;
    this.userId = this.SettingsService.getCurrentUserInfo().id;
    this.childNotificationService.init(this.userId);
  }
  loadDashboardData() {
    this.isLoading = true;

    this.childService.getBalance().subscribe({
      next: (response) => {
        this.balance = response.balance;
      },
      error: (error) => {
        console.error('Error loading balance:', error);
        this.showToast('Failed to load balance', 'danger');
      }
    });

    this.childService.getTransactions().subscribe({
      next: (transactions) => {
        this.recentTransactions = transactions.slice(0, 3);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading transactions:', error);
        this.showToast('Failed to load transactions', 'danger');
        this.isLoading = false;
      }
    });
  }

  goToRequestMoney() {
    this.isRequestMoneyModalOpen = true;
  }

  closeRequestMoneyModal() {
    this.isRequestMoneyModalOpen = false;
    this.requestAmount = 0;
    this.requestReason = '';
  }

  sendRequest() {
    if (this.requestAmount && this.requestReason) {
      this.isLoading = true;

      this.childService.requestMoney(this.requestAmount, this.requestReason).subscribe({
        next: (response) => {
          this.showToast('Request sent successfully!', 'success');
          this.closeRequestMoneyModal();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error sending request:', error);
          this.showToast(error.message || 'Failed to send request', 'danger');
          this.isLoading = false;
        }
      });
    }
  }

  goToSpend() {
    this.isRecordSpendingModalOpen = true;
  }

  closeRecordSpendingModal() {
    this.isRecordSpendingModalOpen = false;
    this.spendAmount = 0;
    this.spendDescription = '';
    this.spendCategory = '';
    this.spendNotes = '';
  }

  recordSpending() {
    if (this.spendAmount && this.spendDescription) {
      this.isLoading = true;

      this.childService.spendMoney(
        this.spendAmount,
        this.spendDescription,
        this.spendCategory,
        this.spendNotes
      ).subscribe({
        next: (response) => {
          this.balance = response.balance;
          this.loadDashboardData();
          this.showToast('Spending recorded successfully!', 'success');
          this.closeRecordSpendingModal();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error recording spending:', error);
          this.showToast(error.message || 'Failed to record spending', 'danger');
          this.isLoading = false;
        }
      });
    }
  }

  goToTransactions() {
    this.router.navigate(['/activity']);
  }

  getTransactionIcon(transaction: Transaction): string {
    return transaction.type === 'in' ? 'arrow-down-circle' : 'arrow-up-circle';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'top',
      color
    });
    await toast.present();
  }
}