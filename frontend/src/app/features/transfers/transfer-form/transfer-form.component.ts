import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService, Product, Warehouse } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-transfer-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center">
      <h3 class="mb-0">New Transfer</h3>
      <a routerLink="/transfers" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left"></i> Back</a>
    </div>
    <div class="card" style="max-width:560px;"><div class="card-body">
      @if (error()) { <div class="alert alert-danger py-2">{{ error() }}</div> }
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="mb-3">
          <label class="form-label">Product *</label>
          <select class="form-select" formControlName="productId">
            <option value="">Select product…</option>
            @for (p of products(); track p.id) { <option [value]="p.id">{{ p.name }} ({{ p.sku }})</option> }
          </select>
        </div>
        <div class="row">
          <div class="col mb-3">
            <label class="form-label">Source Warehouse *</label>
            <select class="form-select" formControlName="sourceWarehouseId">
              <option value="">Select…</option>
              @for (w of warehouses(); track w.id) { <option [value]="w.id">{{ w.name }}</option> }
            </select>
          </div>
          <div class="col mb-3">
            <label class="form-label">Destination Warehouse *</label>
            <select class="form-select" formControlName="destWarehouseId">
              <option value="">Select…</option>
              @for (w of warehouses(); track w.id) { <option [value]="w.id">{{ w.name }}</option> }
            </select>
          </div>
        </div>
        <div class="mb-3"><label class="form-label">Quantity *</label><input class="form-control" type="number" formControlName="quantity" min="1" /></div>
        <div class="mb-3"><label class="form-label">Notes</label><textarea class="form-control" formControlName="notes" rows="2"></textarea></div>
        <button class="btn btn-primary" type="submit" [disabled]="form.invalid || loading()">{{ loading() ? 'Processing…' : 'Execute Transfer' }}</button>
      </form>
    </div></div>
  `
})
export class TransferFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private router = inject(Router);

  products = signal<Product[]>([]);
  warehouses = signal<Warehouse[]>([]);
  loading = signal(false);
  error = signal('');

  form = this.fb.group({
    productId: ['', Validators.required],
    sourceWarehouseId: ['', Validators.required],
    destWarehouseId: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    notes: ['']
  });

  ngOnInit() {
    this.api.getProducts().subscribe(p => this.products.set(p));
    this.api.getWarehouses().subscribe(w => this.warehouses.set(w));
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true); this.error.set('');
    const v = this.form.value;
    this.api.createTransfer({ productId: v.productId!, sourceWarehouseId: v.sourceWarehouseId!, destWarehouseId: v.destWarehouseId!, quantity: v.quantity!, notes: v.notes ?? '' }).subscribe({
      next: () => { this.toast.show('Transfer completed successfully'); this.router.navigate(['/transfers']); },
      error: (e) => { this.error.set(e.error?.message ?? 'Transfer failed'); this.loading.set(false); }
    });
  }
}
