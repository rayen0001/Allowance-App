import { Component } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonSegment, IonSegmentButton, IonLabel, IonCard,
  IonCardContent, IonItem, IonInput, IonButton,
  IonIcon, IonText
} from '@ionic/angular/standalone';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import {
  personOutline, mailOutline, lockClosedOutline,
  linkOutline, eyeOutline, eyeOffOutline
} from 'ionicons/icons';
import { TranslocoModule } from '@ngneat/transloco';
import { AuthService } from '../../services/auth-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    TranslocoModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonSegment, IonSegmentButton, IonLabel, IonCard,
    IonCardContent, IonItem, IonInput, IonButton,
    IonIcon, ReactiveFormsModule, IonText
  ]
})
export class HomePage {
  authMode: 'login' | 'signup' = 'login';
  userRole: 'parent' | 'child' = 'parent';
  loginForm: FormGroup;
  signupForm: FormGroup;
  showLoginPassword: boolean = false;
  showSignupPassword: boolean = false;
  showConfirmPassword: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({
      personOutline,
      mailOutline,
      lockClosedOutline,
      linkOutline,
      eyeOutline,
      eyeOffOutline
    });

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.signupForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
      linkCode: ['']
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    return form.get('password')?.value === form.get('confirmPassword')?.value
      ? null
      : { mismatch: true };
  }

  toggleLoginPasswordVisibility() {
    this.showLoginPassword = !this.showLoginPassword;
  }

  toggleSignupPasswordVisibility() {
    this.showSignupPassword = !this.showSignupPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onAuthModeChange(event: any) {
    this.authMode = event.detail.value;
    this.errorMessage = '';
  }

  onRoleChange(event: any) {
    this.userRole = event.detail.value;
    const linkCodeControl = this.signupForm.get('linkCode');
    
    if (this.userRole === 'child') {
      linkCodeControl?.setValidators([Validators.required]);
    } else {
      linkCodeControl?.clearValidators();
    }
    linkCodeControl?.updateValueAndValidity();
  }

  private async redirectByRole(role: string) {
    if (role === 'parent') {
      await this.router.navigateByUrl('/dashboard-parent');
    } else if (role === 'child') {
      await this.router.navigateByUrl('/dashboard-child');
    }
  }

  onLogin() {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { email, password } = this.loginForm.value;
      
      this.authService.login(email, password).subscribe({
        next: async (response) => {
          console.log('Login successful:', response.user);
          await this.redirectByRole(response.user.role);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Login error:', error);
          this.errorMessage = error.message || 'Login failed';
          this.isLoading = false;
        }
      });
    }
  }

  onSignup() {
    if (this.signupForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { name, email, password, linkCode } = this.signupForm.value;
      
      this.authService.signup(
        name,
        email,
        password,
        this.userRole,
        this.userRole === 'child' ? linkCode : undefined
      ).subscribe({
        next: async (response) => {
          console.log('Signup successful:', response.user);
          await this.redirectByRole(response.user.role);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Signup error:', error);
          this.errorMessage = error.message || 'Signup failed';
          this.isLoading = false;
        }
      });
    }
  }
}