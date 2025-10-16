import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonButton, IonCard,
  IonCardContent, IonCardHeader, IonCardTitle,
  IonIcon, IonBadge, IonProgressBar,IonSpinner
} from '@ionic/angular/standalone';
import { TranslocoModule } from '@ngneat/transloco';
import { addIcons } from 'ionicons';
import {
  settingsOutline, wallet, trendingDown, restaurant,
  gameController, cart, car, school, cash, receiptOutline
} from 'ionicons/icons';
import { ParentService } from '../../../services/parent-service';
import { SettingsService } from '../../../services/settings-service';
import { ChildDetailsResponse } from '../../../models';

@Component({
  selector: 'app-child-spending',
  templateUrl: './child-spending.page.html',
  styleUrls: ['./child-spending.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonButton, IonCard,
    IonCardContent, IonCardHeader, IonCardTitle,
    IonIcon, IonBadge, IonProgressBar, TranslocoModule,IonSpinner
  ]
})
export class ChildSpendingPage implements OnInit {
  childId: string = '';
  child?: ChildDetailsResponse;
  isLoading: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private parentService: ParentService,
    private SettingsService:SettingsService
  ) {
    addIcons({
      'settings-outline': settingsOutline,
      'wallet': wallet,
      'trending-down': trendingDown,
      'restaurant': restaurant,
      'game-controller': gameController,
      'cart': cart,
      'car': car,
      'school': school,
      'cash': cash,
      'receipt-outline': receiptOutline
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.childId = params['id'];
      if (this.childId) {
        this.loadChildData();
      }
    });
  }

  loadChildData() {
    this.isLoading = true;
    this.parentService.getChildDetails(this.childId).subscribe({
      next: (child) => {
        this.child = child;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading child data:', err);
        this.isLoading = false;
      }
    });
  }
 currency=this.SettingsService.getCurrentSettings().currency;
  getSpendingPercentage(): number {
    if (!this.child || this.child.monthlyBudget === 0) return 0;
    return (this.child.monthlySpent / this.child.monthlyBudget) * 100;
  }

  formatDate(dateString: Date): string {
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    } as any);
  }

  getSpendingColor(): string {
    const percentage = this.getSpendingPercentage();
    if (percentage >= 90) return 'danger';
    if (percentage >= 70) return 'warning';
    return 'success';
  }

  getRemainingBudget(): number {
    if (!this.child) return 0;
    return Math.max(0, this.child.monthlyBudget - this.child.monthlySpent);
  }

  getCategoryIcon(category?: string): string {
    switch (category) {
      case 'food': return 'restaurant';
      case 'entertainment': return 'game-controller';
      case 'shopping': return 'cart';
      case 'transport': return 'car';
      case 'education': return 'school';
      default: return 'cash';
    }
  }

  getCategoryColor(category?: string): string {
    switch (category) {
      case 'food': return 'warning';
      case 'entertainment': return 'secondary';
      case 'shopping': return 'primary';
      case 'transport': return 'tertiary';
      case 'education': return 'success';
      default: return 'medium';
    }
  }
}