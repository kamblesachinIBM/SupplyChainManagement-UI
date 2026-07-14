import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-warehouse-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center">
      <h3 class="mb-0">{{ isEdit ? 'Edit Warehouse' : 'New Warehouse' }}</h3>
      <a routerLink="/warehouses" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left"></i> Back</a>
    </div>
    <div class="card" style="max-width:520px;"><div class="card-body">
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="mb-3"><label class="form-label">Name *</label><input class="form-control" formControlName="name" /></div>
        <div class="mb-3"><label class="form-label">Location</label><input class="form-control" formControlName="location" /></div>
        <div class="mb-3"><label class="form-label">Capacity *</label><input class="form-control" type="number" formControlName="capacity" /></div>
        <button class="btn btn-primary" type="submit" [disabled]="form.invalid || loading()">{{ loading() ? 'Saving…' : 'Save' }}</button>
      </form>
    </div></div>
  `
})
export class WarehouseFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = false; editId = ''; loading = signal(false);
  form = this.fb.group({ name: ['', Validators.required], location: [''], capacity: [0, [Validators.required, Validators.min(1)]] });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) { this.isEdit = true; this.editId = id; this.api.getWarehouse(id).subscribe(w => this.form.patchValue(w)); }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    const v = this.form.value;
    const req = this.isEdit ? this.api.updateWarehouse(this.editId, v as any) : this.api.createWarehouse(v as any);
    req.subscribe({
      next: () => { this.toast.show(this.isEdit ? 'Warehouse updated' : 'Warehouse created'); this.router.navigate(['/warehouses']); },
      error: () => { this.toast.show('Save failed', 'error'); this.loading.set(false); }
    });
  }
}
