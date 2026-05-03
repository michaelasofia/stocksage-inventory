import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  showPassword = false;
  rememberMe = false;

  form = {
    email: '',
    password: '',
    role: 'user'
  };

  constructor(private auth: AuthService, private router: Router) {}

  login(): void {
    this.auth.login({
      email: this.form.email,
      password: this.form.password
    }).subscribe({
      next: async (res) => {
        if (!res?.user || !res?.token) {
          Swal.fire('Login Failed', 'Invalid server response.', 'error');
          return;
        }

        if (res.user.role !== this.form.role) {
          Swal.fire(
            'Wrong Dashboard',
            `This account is registered as ${res.user.role}. Please select the correct login role.`,
            'warning'
          );
          return;
        }

        this.auth.saveUser(res);

        await Swal.fire({
          icon: 'success',
          title: `Welcome ${res.user.name}!`,
          text: 'Welcome to StockSage',
          timer: 1600,
          showConfirmButton: false
        });

        if (res.user.role === 'admin') {
          this.router.navigateByUrl('/dashboard');
        } else {
          this.router.navigateByUrl('/user-dashboard');
        }
      },
      error: () => {
        Swal.fire('Login Failed', 'Invalid email or password.', 'error');
      }
    });
  }

  forgotPassword(): void {
    Swal.fire(
      'Forgot Password',
      'Please contact the system administrator to reset your password.',
      'info'
    );
  }
}