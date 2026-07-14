import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { NgClass } from '@angular/common';
import { ApiService, StockLevel } from '../../../core/services/api.service';
import { SortableHeaderDirective, SortEvent } from '../../../shared/directives/sortable-header.directive';

@Component({
  selector: 'app-stock-level-dashboard',
  standalone: true,
  imports: [NgClass, SortableHeaderDirective],
  template: `
    <div class="page-header">
      <h3 class="mb-0">Stock Level Dashboard</h3>
    </div>
    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <div class="card text-center p-3">
          <div class="fs-4 fw-bold text-primary">{{ total() }}</div>
          <div class="text-muted small">Total SKU Records</div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card text-center p-3">
          <div class="fs-4 fw-bold text-danger">{{ lowCount() }}</div>
          <div class="text-muted small">Low Stock Items</div>
        </div>
      </div>
    </div>
    @if (loading()) { <div class="text-center py-4"><div class="spinner-border text-primary"></div></div> }
    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th sortable="productName"  [direction]="col()==='productName'  ? dir() : ''" (sort)="onSort($event)">Product{{ col()==='productName'  ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="productSKU"   [direction]="col()==='productSKU'   ? dir() : ''" (sort)="onSort($event)">SKU{{ col()==='productSKU'      ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="category"     [direction]="col()==='category'     ? dir() : ''" (sort)="onSort($event)">Category{{ col()==='category'    ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="warehouseName"[direction]="col()==='warehouseName'? dir() : ''" (sort)="onSort($event)">Warehouse{{ col()==='warehouseName' ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="quantity"     [direction]="col()==='quantity'     ? dir() : ''" (sort)="onSort($event)">Quantity{{ col()==='quantity'     ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="isLowStock"   [direction]="col()==='isLowStock'   ? dir() : ''" (sort)="onSort($event)">Status{{ col()==='isLowStock'    ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
            </tr>
          </thead>
          <tbody>
            @for (s of sorted(); track s.productId + s.warehouseId) {
              <tr [ngClass]="{ 'low-stock-row': s.isLowStock }">
                <td>{{ s.productName }}</td>
                <td><code>{{ s.productSKU }}</code></td>
                <td>{{ s.category }}</td>
                <td>{{ s.warehouseName }}</td>
                <td class="fw-bold" [ngClass]="{ 'text-danger': s.isLowStock }">{{ s.quantity }}</td>
                <td>
                  @if (s.isLowStock) { <span class="badge bg-danger">Low Stock</span> }
                  @else { <span class="badge bg-success">OK</span> }
                </td>
              </tr>
            }
            @empty { <tr><td colspan="6" class="text-center text-muted">No data.</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class StockLevelDashboardComponent implements OnInit {
  private api = inject(ApiService);

  private _levels = signal<StockLevel[]>([]);
  loading = signal(false);
  total = signal(0);
  lowCount = signal(0);
  col = signal<string>('productName');
  dir = signal<'asc' | 'desc'>('asc');

  sorted = computed(() => {
    const c = this.col(), d = this.dir(), list = [...this._levels()];
    return list.sort((a, b) => {
      const av = (a as any)[c] ?? '', bv = (b as any)[c] ?? '';
      const cmp = typeof av === 'number' || typeof av === 'boolean'
        ? (av as any) - (bv as any)
        : String(av).localeCompare(String(bv));
      return d === 'asc' ? cmp : -cmp;
    });
  });

  levels = this.sorted;

  onSort(e: SortEvent) { this.col.set(e.column); this.dir.set(e.direction); }

  ngOnInit() {
    this.loading.set(true);
    this.api.getStockLevels().subscribe({
      next: data => {
        this._levels.set(data);
        this.total.set(data.length);
        this.lowCount.set(data.filter(s => s.isLowStock).length);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
