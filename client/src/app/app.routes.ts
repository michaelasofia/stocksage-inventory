import { Routes } from '@angular/router';

import { LoginComponent } from './pages/auth/login/login.component';
import { RegisterComponent } from './pages/auth/register/register.component';

import { DashboardComponent } from './pages/admin/dashboard/dashboard.component';
import { UserDashboardComponent } from './pages/user/dashboard/user-dashboard.component';

export const routes: Routes = [
  { path: '', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // ADMIN DASHBOARD ONLY
  { path: 'dashboard', component: DashboardComponent },

  // USER DASHBOARD ONLY
  { path: 'user-dashboard', component: UserDashboardComponent },

  { path: '**', redirectTo: '' }
];