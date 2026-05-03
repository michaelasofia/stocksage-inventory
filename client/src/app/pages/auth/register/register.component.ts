import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  showPassword = false;

  form = {
    name: '',
    email: '',
    password: '',
    role: 'user',
    adminKey: ''
  };

  constructor(private auth: AuthService, private router: Router) {}

  register(): void {
    this.auth.register(this.form).subscribe({
      next: () => {
        alert('Registration successful!');
        this.router.navigate(['/']);
      },
      error: (err) => {
        alert(err.error?.message || 'Registration failed.');
      }
    });
  }
}