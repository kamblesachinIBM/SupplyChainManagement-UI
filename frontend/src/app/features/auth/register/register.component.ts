import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div class="card shadow" style="width:420px;">
        <div class="card-body p-4">
          <h4 class="card-title mb-4 text-center fw-bold"><i class="bi bi-person-plus text-primary"></i> Register</h4>
          @if (error) { <div class="alert alert-danger py-2">{{ error }}</div> }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="mb-3">
              <label class="form-label">Username</label>
              <input class="form-control" formControlName="username" />
            </div>
            <div class="mb-3">
              <label class="form-label">Email</label>
              <input class="form-control" type="email" formControlName="email" />
            </div>
            <div class="mb-3">
              <label class="form-label">Password</label>
              <input class="form-control" type="password" formControlName="password" />
            </div>
            <div class="mb-3">
              <label class="form-label">Role</label>
              <select class="form-select" formControlName="role">
                <option value="Viewer">Viewer</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <button class="btn btn-success w-100" type="submit" [disabled]="form.invalid || loading">
              {{ loading ? 'Creating…' : 'Create Account' }}
            </button>
          </form>
          <p class="text-center mt-3 mb-0"><a routerLink="/login">Back to login</a></p>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['Viewer']
  });
  error = ''; loading = false;

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    const { username, email, password, role } = this.form.value;
    this.auth.register(username!, email!, password!, role!).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message ?? 'Registration failed'; this.loading = false; }
    });
  }
}
