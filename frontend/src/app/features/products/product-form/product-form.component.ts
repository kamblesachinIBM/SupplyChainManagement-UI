import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center">
      <h3 class="mb-0">{{ isEdit ? 'Edit Product' : 'New Product' }}</h3>
      <a routerLink="/products" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left"></i> Back</a>
    </div>
    <div class="card" style="max-width:600px;">
      <div class="card-body">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="mb-3"><label class="form-label">Name *</label><input class="form-control" formControlName="name" /></div>
          <div class="row">
            <div class="col mb-3"><label class="form-label">SKU *</label><input class="form-control" formControlName="sku" /></div>
            <div class="col mb-3"><label class="form-label">Category</label><input class="form-control" formControlName="category" /></div>
          </div>
          <div class="mb-3"><label class="form-label">Description</label><textarea class="form-control" formControlName="description" rows="2"></textarea></div>
          <div class="row">
            <div class="col mb-3"><label class="form-label">Unit Price *</label><input class="form-control" type="number" step="0.01" formControlName="unitPrice" /></div>
            <div class="col mb-3"><label class="form-label">Unit of Measure *</label><input class="form-control" formControlName="unitOfMeasure" /></div>
          </div>
          <button class="btn btn-primary" type="submit" [disabled]="form.invalid || loading()">{{ loading() ? 'Saving…' : 'Save' }}</button>
        </form>
      </div>
    </div>
  `
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = false;
  editId = '';
  loading = signal(false);

  form = this.fb.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    description: [''],
    category: [''],
    unitPrice: [0, [Validators.required, Validators.min(0.01)]],
    unitOfMeasure: ['', Validators.required]
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.editId = id;
      this.api.getProduct(id).subscribe(p => this.form.patchValue(p));
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    const v = this.form.value;
    const req = this.isEdit ? this.api.updateProduct(this.editId, v as any) : this.api.createProduct(v as any);
    req.subscribe({
      next: () => { this.toast.show(this.isEdit ? 'Product updated' : 'Product created'); this.router.navigate(['/products']); },
      error: () => { this.toast.show('Save failed', 'error'); this.loading.set(false); }
    });
  }
}
