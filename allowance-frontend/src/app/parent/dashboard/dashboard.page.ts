import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { addIcons } from 'ionicons';
import {
  settingsOutline, notifications, chevronForward, cash,
  checkmarkCircle, person, peopleOutline
} from 'ionicons/icons';
import { ParentService } from '../../../services/parent-service';
import { SettingsService } from '../../../services/settings-service';
import { Child, Request } from '../../../models';
import { ParentNotificationService } from 'src/services/parent-notification-service';

addIcons({
  'settings-outline': settingsOutline,
  notifications: notifications,
  'chevron-forward': chevronForward,
  cash: cash,
  'checkmark-circle': checkmarkCircle,
  person: person,
  'people-outline': peopleOutline
});

@Component({
  selector: 'app-parent-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IonicModule, TranslocoModule]
})
export class ParentDashboardPage implements OnInit,OnDestroy {
  children: Child[] = [];
  pendingRequests: Request[] = [];
  username!: string;
  currency!:string;
  userId!:string;

  constructor(
    private router: Router,
    private parentService: ParentService,
    private SettingsService:SettingsService,
    private translocoService: TranslocoService,
    private parentNotificationService:ParentNotificationService,
  ) {}
  ngOnDestroy(): void {
     this.parentNotificationService.destroy();
  }

  ngOnInit() {
    this.loadData();
    this.currency=this.SettingsService.getCurrentSettings().currency;
    this.username=this.SettingsService.getCurrentUserInfo().name;
    this.userId =this.SettingsService.getCurrentUserInfo().id;
    this.parentNotificationService.init(this.userId);
  }

  private loadData() {
    this.parentService.getChildren().subscribe({
      next: (children) => {
        this.children = children;
      },
      error: (error) => {
        console.error('Error fetching children:', error.message);
      }
    });

    this.parentService.getPendingRequests().subscribe({
      next: (requests) => {
        this.pendingRequests = requests;
      },
      error: (error) => {
        console.error('Error fetching pending requests:', error.message);
      }
    });
  }

  goToRequests() {
    this.router.navigate(['/requests']);
  }

  goToSetAllowance() {
    this.router.navigate(['/set-allowance']);
  }

  viewChild(childId: string) {
    this.router.navigate(['/child-spending', childId]);
  }

  getChildName(childId: string): string {
    const child = this.children.find((c) => c._id === childId);
    return child ? child.name : 'Unknown';
  }
}