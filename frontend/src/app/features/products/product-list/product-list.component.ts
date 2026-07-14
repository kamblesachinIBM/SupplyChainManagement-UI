import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ApiService, Product } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { SortableHeaderDirective, SortEvent } from '../../../shared/directives/sortable-header.directive';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, SortableHeaderDirective],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center">
      <h3 class="mb-0">Products</h3>
      <a routerLink="/products/new" class="btn btn-primary btn-sm"><i class="bi bi-plus-lg"></i> New Product</a>
    </div>
    @if (loading()) { <div class="text-center py-4"><div class="spinner-border text-primary"></div></div> }
    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th sortable="name"      [direction]="col()==='name'      ? dir() : ''" (sort)="onSort($event)">Name{{ col()==='name'      ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="sku"       [direction]="col()==='sku'       ? dir() : ''" (sort)="onSort($event)">SKU{{ col()==='sku'        ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="category"  [direction]="col()==='category'  ? dir() : ''" (sort)="onSort($event)">Category{{ col()==='category'  ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="unitPrice" [direction]="col()==='unitPrice' ? dir() : ''" (sort)="onSort($event)">Unit Price{{ col()==='unitPrice' ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th>UoM</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (p of sorted(); track p.id) {
              <tr>
                <td>{{ p.name }}</td>
                <td><code>{{ p.sku }}</code></td>
                <td>{{ p.category }}</td>
                <td>{{ p.unitPrice | currency }}</td>
                <td>{{ p.unitOfMeasure }}</td>
                <td>
                  <a [routerLink]="['/products', p.id, 'edit']" class="btn btn-outline-secondary btn-sm me-1"><i class="bi bi-pencil"></i></a>
                  <button class="btn btn-outline-danger btn-sm" (click)="delete(p.id)"><i class="bi bi-trash"></i></button>
                </td>
              </tr>
            }
            @empty { <tr><td colspan="6" class="text-center text-muted">No products found.</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ProductListComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  private _products = signal<Product[]>([]);
  loading = signal(false);
  col = signal<string>('name');
  dir = signal<'asc' | 'desc'>('asc');

  sorted = computed(() => {
    const c = this.col(), d = this.dir(), list = [...this._products()];
    return list.sort((a, b) => {
      const av = (a as any)[c] ?? '', bv = (b as any)[c] ?? '';
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return d === 'asc' ? cmp : -cmp;
    });
  });

  // keep alias so template still works as `products()`
  products = this.sorted;

  onSort(e: SortEvent) { this.col.set(e.column); this.dir.set(e.direction); }

  ngOnInit() { this.load(); }
  load() {
    this.loading.set(true);
    this.api.getProducts().subscribe({ next: p => { this._products.set(p); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  delete(id: string) {
    if (!confirm('Delete this product?')) return;
    this.api.deleteProduct(id).subscribe({ next: () => { this.toast.show('Product deleted'); this.load(); }, error: () => this.toast.show('Delete failed', 'error') });
  }
}
