import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonButton, IonCard,
  IonCardContent, IonItem, IonLabel, IonSelect,
  IonSelectOption, IonInput, IonTextarea, IonIcon,
  ToastController,IonSpinner
} from '@ionic/angular/standalone';
import { ParentService } from '../../../services/parent-service';
import { SettingsService } from 'src/services/settings-service';
import { Child } from '../../../models';

@Component({
  selector: 'app-set-allowance',
  templateUrl: './set-allowance.page.html',
  styleUrls: ['./set-allowance.page.scss'],
  standalone: true,
  imports: [
    TranslocoModule, CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonButton, IonCard,
    IonCardContent, IonItem, IonLabel, IonSelect,
    IonSelectOption, IonInput, IonTextarea, IonIcon,IonSpinner
  ]
})
export class SetAllowancePage implements OnInit {
  children: Child[] = [];
  selectedChild = '';
  allowance: number | null = null;
  budget: number | null = null;
  note = '';
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private toastController: ToastController,
    private parentService: ParentService,
    private SettingsService:SettingsService
  ) {}

  ngOnInit() {
    this.loadChildren();
  }

  loadChildren() {
    this.isLoading = true;
    this.parentService.getChildren().subscribe({
      next: (children) => {
        this.children = children;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load children:', err);
        this.isLoading = false;
      }
    });
  }

  setQuickAmount(value: number, type: 'allowance' | 'budget') {
    if (type === 'allowance') this.allowance = value;
    if (type === 'budget') this.budget = value;
  }
 currency=this.SettingsService.getCurrentSettings().currency;
  async submit() {
    if (!this.selectedChild) return;

    this.isLoading = true;

    const requests: Promise<any>[] = [];

    if (this.allowance && this.allowance > 0) {
      requests.push(
        this.parentService.setAllowance(this.selectedChild, this.allowance).toPromise()
      );
    }

    if (this.budget && this.budget > 0) {
      requests.push(
        this.parentService.setBudget(this.selectedChild, this.budget).toPromise()
      );
    }

    try {
      await Promise.all(requests);

      const child = this.children.find(c => c._id === this.selectedChild);

      const toast = await this.toastController.create({
        message: `Successfully updated ${
          this.allowance ? 'allowance' : ''
        }${this.allowance && this.budget ? ' and ' : ''}${
          this.budget ? 'budget' : ''
        } for ${child?.name || 'child'}`,
        duration: 2000,
        color: 'success',
        position: 'bottom'
      });
      toast.present();

      this.selectedChild = '';
      this.allowance = null;
      this.budget = null;
      this.note = '';

      setTimeout(() => this.router.navigate(['/dashboard-parent']), 1000);
    } catch (err: any) {
      const toast = await this.toastController.create({
        message: `Failed to update: ${err.message}`,
        duration: 2000,
        color: 'danger',
        position: 'bottom'
      });
      toast.present();
    } finally {
      this.isLoading = false;
    }
  }
}