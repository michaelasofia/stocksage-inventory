import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  // Removed styleUrls: ['./sidebar.component.css'] to fix error
})
export class SidebarComponent {
  constructor(private auth: AuthService, private router: Router) {}

  logout() {
    if(confirm('Are you sure you want to sign out?')) {
      this.auth.logout();
      this.router.navigate(['/auth/login']);
    }
  }
}