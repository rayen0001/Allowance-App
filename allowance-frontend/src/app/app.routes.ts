import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { authGuard } from 'src/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'pin-lock',
    loadComponent: () => import('./pin-lock/pin-lock.page').then(m => m.PinLockPage)
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then(m => m.HomePage)

  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'settings',
    loadComponent: () => import('./settings/settings.page').then(m => m.SettingsPage)
  },
  {
    path: 'dashboard-child',
    loadComponent: () => import('./child/dashboard/dashboard.page').then(m => m.ChildDashboardPage),
    canActivate: [authGuard]
  },
  {
    path: 'dashboard-parent',
    loadComponent: () => import('./parent/dashboard/dashboard.page').then(m => m.ParentDashboardPage),
    canActivate: [authGuard]
  },
  {
    path: 'activity',
    loadComponent: () => import('./child/activity/activity.page').then(m => m.ActivityPage),
    canActivate: [authGuard]
  },
  {
    path: 'requests',
    loadComponent: () => import('./parent/requests/requests.page').then(m => m.RequestsPage),
    canActivate: [authGuard]
  },
  {
    path: 'set-allowance',
    loadComponent: () => import('./parent/set-allowance/set-allowance.page').then(m => m.SetAllowancePage),
    canActivate: [authGuard]
  },
  {
    path: 'child-spending/:id',
    loadComponent: () => import('./parent/child-spending/child-spending.page').then(m => m.ChildSpendingPage),
    canActivate: [authGuard]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}