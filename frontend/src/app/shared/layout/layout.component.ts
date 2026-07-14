import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgClass],
  template: `
    <div class="d-flex">
      <!-- Sidebar -->
      <nav class="sidebar d-flex flex-column p-3" style="width:220px; min-width:220px;">
        <div class="mb-4">
          <h5 class="text-white fw-bold"><i class="bi bi-box-seam"></i> SupplyChain</h5>
          <small class="text-muted">{{ user?.username }} ({{ user?.role }})</small>
        </div>
        <ul class="nav flex-column gap-1">
          <li class="nav-item"><a class="nav-link" routerLink="/dashboard" routerLinkActive="active"><i class="bi bi-speedometer2"></i> Dashboard</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/products" routerLinkActive="active"><i class="bi bi-box"></i> Products</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/warehouses" routerLinkActive="active"><i class="bi bi-building"></i> Warehouses</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/inventory" routerLinkActive="active"><i class="bi bi-archive"></i> Inventory</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/transfers" routerLinkActive="active"><i class="bi bi-arrow-left-right"></i> Transfers</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/reports" routerLinkActive="active"><i class="bi bi-file-earmark-bar-graph"></i> Reports</a></li>
        </ul>
        <div class="mt-auto">
          <button class="btn btn-outline-secondary btn-sm w-100" (click)="logout()"><i class="bi bi-box-arrow-right"></i> Logout</button>
        </div>
      </nav>
      <!-- Main content -->
      <main class="flex-grow-1 p-4" style="min-height:100vh;">
        <!-- Toast container -->
        <div style="position:fixed;top:1rem;right:1rem;z-index:9999;min-width:280px;">
          @for (toast of toasts(); track $index) {
            <div class="alert mb-2 py-2" [ngClass]="{ 'alert-success': toast.type==='success', 'alert-danger': toast.type==='error', 'alert-info': toast.type==='info' }" role="alert">
              {{ toast.message }}
            </div>
          }
        </div>
        <router-outlet />
      </main>
    </div>
  `
})
export class LayoutComponent {
  private auth = inject(AuthService);
  protected toastSvc = inject(ToastService);
  protected toasts = this.toastSvc.toasts;
  protected user = this.auth.getUser();
  logout() { this.auth.logout(); }
}
