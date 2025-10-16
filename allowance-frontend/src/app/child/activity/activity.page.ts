import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslocoService, TranslocoModule } from '@ngneat/transloco';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonLabel, IonIcon, IonButtons, IonBackButton,
  IonButton, IonSegment, IonSegmentButton,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonBadge,
  IonSpinner, AlertController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  settingsOutline, arrowUpCircle, handRight, trophy,
  checkmarkCircle, closeCircle, timeOutline, cart, add, cash
} from 'ionicons/icons';
import { ChildService } from '../../../services/child-service';
import { SettingsService } from 'src/services/settings-service';
import { Transaction, Request, Goal } from '../../../models';

@Component({
  selector: 'app-activity',
  templateUrl: './activity.page.html',
  styleUrls: ['./activity.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonLabel, IonIcon,
    IonButtons, IonBackButton, IonButton, IonSegment, IonSegmentButton,
    IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonBadge,
    IonSpinner, TranslocoModule
  ]
})
export class ActivityPage implements OnInit {
  selectedSegment: string = 'spending';
  isLoading = false;

  spendingList: Transaction[] = [];
  requestsList: Request[] = [];
  goalsList: Goal[] = [];

  constructor(
    private alertController: AlertController,
    private toastController: ToastController,
    private translocoService: TranslocoService,
    private cdr: ChangeDetectorRef,
    private childService: ChildService,
    private SettingsService:SettingsService
  ) {
    addIcons({
      'settings-outline': settingsOutline,
      'arrow-up-circle': arrowUpCircle,
      'hand-right': handRight,
      'trophy': trophy,
      'checkmark-circle': checkmarkCircle,
      'close-circle': closeCircle,
      'time-outline': timeOutline,
      'cart': cart,
      'add': add,
      'cash': cash
    });
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.loadTransactions();
    this.loadRequests();
    this.loadGoals();
  }
getTotalSpending(): string {
    return this.spendingList.reduce((sum, s) => sum + s.amount, 0).toFixed(2);
  }
  loadTransactions() {
    this.childService.getTransactions().subscribe({
      next: (transactions) => {
        this.spendingList = transactions.filter(t => t.type === 'out');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading transactions:', error);
        this.showToast('Failed to load spending history', 'danger');
        this.isLoading = false;
      }
    });
  }

  loadRequests() {
    this.childService.getRequests().subscribe({
      next: (requests) => {
        this.requestsList = requests;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading requests:', error);
        this.showToast('Failed to load requests', 'danger');
      }
    });
  }
 currency=this.SettingsService.getCurrentSettings().currency;
  loadGoals() {
    this.childService.getGoals().subscribe({
      next: (goals) => {
        this.goalsList = goals;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading goals:', error);
        this.showToast('Failed to load goals', 'danger');
      }
    });
  }

  segmentChanged(event: any) {
    this.selectedSegment = event.detail.value;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'approved': return 'success';
      case 'rejected': return 'danger';
      case 'pending': return 'warning';
      default: return 'medium';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'approved': return 'checkmark-circle';
      case 'rejected': return 'close-circle';
      case 'pending': return 'time-outline';
      default: return 'time-outline';
    }
  }

  getCategoryIcon(category?: string): string {
    switch (category) {
      case 'food': return 'restaurant';
      case 'entertainment': return 'game-controller';
      case 'shopping': return 'cart';
      case 'transport': return 'car';
      default: return 'cash';
    }
  }

  getGoalProgress(goal: Goal): number {
    return (goal.currentAmount / goal.targetAmount) * 100;
  }

  isGoalComplete(goal: Goal): boolean {
    return goal.currentAmount >= goal.targetAmount;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  async addNewGoal() {
    const alert = await this.alertController.create({
      header: this.translocoService.translate('activity.create_goal.title'),
      inputs: [
        {
          name: 'title',
          type: 'text',
          placeholder: this.translocoService.translate('activity.create_goal.title_placeholder')
        },
        {
          name: 'targetAmount',
          type: 'number',
          placeholder: this.translocoService.translate('activity.create_goal.target_placeholder'),
          min: 1
        },
        {
          name: 'deadline',
          type: 'date',
          placeholder: this.translocoService.translate('activity.create_goal.deadline_placeholder')
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: this.translocoService.translate('activity.create_goal.description_placeholder')
        }
      ],
      buttons: [
        {
          text: this.translocoService.translate('activity.create_goal.cancel'),
          role: 'cancel'
        },
        {
          text: this.translocoService.translate('activity.create_goal.confirm'),
          handler: (data) => {
            if (data.title && data.targetAmount && data.deadline) {
              this.createGoal(data);
              return true;
            }
            return false;
          }
        }
      ]
    });

    await alert.present();
  }

  createGoal(data: any) {
    this.childService.createGoal(
      data.title,
      parseFloat(data.targetAmount),
      data.deadline,
      data.description
    ).subscribe({
      next: (newGoal) => {
        this.goalsList.unshift(newGoal);
        this.showToast('Goal created successfully!', 'success');
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating goal:', error);
        this.showToast(error.message || 'Failed to create goal', 'danger');
      }
    });
  }

  async contributeToGoal(goal: Goal) {
    const currentProgress = `$${goal.currentAmount.toFixed(2)} / $${goal.targetAmount.toFixed(2)}`;

    const alert = await this.alertController.create({
      header: this.translocoService.translate('activity.contribute_goal.title', { goal: goal.title }),
      message: `${this.translocoService.translate('activity.contribute_goal.message')}\n${currentProgress}`,
      inputs: [
        {
          name: 'amount',
          type: 'number',
          placeholder: this.translocoService.translate('activity.contribute_goal.placeholder'),
          min: 0.01
        }
      ],
      buttons: [
        {
          text: this.translocoService.translate('activity.contribute_goal.cancel'),
          role: 'cancel'
        },
        {
          text: this.translocoService.translate('activity.contribute_goal.confirm'),
          handler: (data) => {
            if (data.amount && parseFloat(data.amount) > 0) {
              this.contributeAmount(goal, parseFloat(data.amount));
              return true;
            }
            return false;
          }
        }
      ]
    });

    await alert.present();
  }

  contributeAmount(goal: Goal, amount: number) {
    this.childService.contributeToGoal(goal._id, amount).subscribe({
      next: (response) => {
        const goalIndex = this.goalsList.findIndex(g => g._id === goal._id);
        if (goalIndex !== -1) {
          this.goalsList[goalIndex].currentAmount = response.currentAmount;
        }
        this.showToast(`$${amount.toFixed(2)} contributed to ${goal.title}!`, 'success');
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error contributing to goal:', error);
        this.showToast(error.message || 'Failed to contribute to goal', 'danger');
      }
    });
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