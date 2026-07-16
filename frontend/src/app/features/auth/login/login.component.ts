import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div class="card shadow" style="width:380px;">
        <div class="card-body p-4">
          <h4 class="card-title mb-4 text-center fw-bold"><i class="bi bi-box-seam text-primary"></i> US IBM Supply Chain</h4>
          <h6 class="text-muted text-center mb-4">Sign in to your account</h6>

          @if (error()) {
            <div class="alert alert-danger py-2 d-flex align-items-center gap-2">
              <i class="bi" [class]="errorIcon()"></i>
              <span>{{ error() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="mb-3">
              <label class="form-label">Username</label>
              <input class="form-control" formControlName="username" placeholder="admin"
                     [class.is-invalid]="form.get('username')?.invalid && form.get('username')?.touched" />
            </div>
            <div class="mb-3">
              <label class="form-label">Password</label>
              <input class="form-control" type="password" formControlName="password" placeholder="••••••••"
                     [class.is-invalid]="form.get('password')?.invalid && form.get('password')?.touched" />
            </div>
            <button class="btn btn-primary w-100" type="submit" [disabled]="form.invalid || loading()">
              @if (loading()) {
                <span class="spinner-border spinner-border-sm me-2"></span> Signing in…
              } @else {
                Sign In
              }
            </button>
          </form>
          <p class="text-center mt-3 mb-0"><a routerLink="/register">Create account</a></p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({ username: ['', Validators.required], password: ['', Validators.required] });
  error = signal('');
  errorIcon = signal('bi-exclamation-triangle-fill');
  loading = signal(false);

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { username, password } = this.form.value;
    this.auth.login(username!, password!).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e: HttpErrorResponse) => {
        this.loading.set(false);
        if (e.status === 0) {
          // Network error — API is down or unreachable
          this.error.set('Cannot reach the server. Please check your connection or try again later.');
          this.errorIcon.set('bi-wifi-off');
        } else if (e.status === 401) {
          this.error.set('Invalid username or password.');
          this.errorIcon.set('bi-lock-fill');
        } else {
          this.error.set(`Unexpected error (${e.status}). Please try again.`);
          this.errorIcon.set('bi-exclamation-triangle-fill');
        }
      }
    });
  }
}
