import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonCard, IonCardContent,
  IonIcon, IonButton, ToastController,IonSpinner
} from '@ionic/angular/standalone';
import { ParentService } from '../../../services/parent-service';
import { SettingsService } from 'src/services/settings-service';
import { Request } from '../../../models';

@Component({
  selector: 'app-requests',
  templateUrl: './requests.page.html',
  styleUrls: ['./requests.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonCard, IonCardContent,
    IonIcon, IonButton, TranslocoModule,IonSpinner
  ]
})
export class RequestsPage implements OnInit {
  requests: Request[] = [];
  isLoading: boolean = false;

  constructor(
    private parentService: ParentService,
    private toastController: ToastController,
    private SettingsService:SettingsService
  ) {}

  ngOnInit() {
    this.loadRequests();
  }
 currency=this.SettingsService.getCurrentSettings().currency;
  loadRequests() {
    this.isLoading = true;
    this.parentService.getPendingRequests().subscribe({
      next: (requests) => {
        this.requests = requests;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load requests:', err);
        this.isLoading = false;
      }
    });
  }

  async approveRequest(requestId: string) {
    const request = this.requests.find((r) => r._id === requestId);
    if (!request) return;

    this.parentService.approveRequest(requestId).subscribe({
      next: async () => {
        this.requests = this.requests.filter((r) => r._id !== requestId);
        
        const childName = typeof request.child === 'object' 
          ? request.child.name 
          : 'child';
        
        const toast = await this.toastController.create({
          message: `Approved $${request.amount} for ${childName}`,
          duration: 2000,
          color: 'success',
          position: 'bottom'
        });
        toast.present();
      },
      error: async (err) => {
        const toast = await this.toastController.create({
          message: `Failed to approve request: ${err.message}`,
          duration: 2000,
          color: 'danger',
          position: 'bottom'
        });
        toast.present();
      }
    });
  }

  async rejectRequest(requestId: string) {
    const request = this.requests.find((r) => r._id === requestId);
    if (!request) return;

    this.parentService.rejectRequest(requestId).subscribe({
      next: async () => {
        this.requests = this.requests.filter((r) => r._id !== requestId);
        
        const childName = typeof request.child === 'object' 
          ? request.child.name 
          : 'child';
        
        const toast = await this.toastController.create({
          message: `Rejected request from ${childName}`,
          duration: 2000,
          color: 'danger',
          position: 'bottom'
        });
        toast.present();
      },
      error: async (err) => {
        const toast = await this.toastController.create({
          message: `Failed to reject request: ${err.message}`,
          duration: 2000,
          color: 'danger',
          position: 'bottom'
        });
        toast.present();
      }
    });
  }

  getChildName(request: Request): string {
    return typeof request.child === 'object' ? request.child.name : 'Unknown';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }
}