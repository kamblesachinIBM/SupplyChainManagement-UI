import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiService, Inventory, Product, Warehouse } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { SortableHeaderDirective, SortEvent } from '../../../shared/directives/sortable-header.directive';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [FormsModule, DatePipe, SortableHeaderDirective],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center">
      <h3 class="mb-0">Inventory</h3>
      <button class="btn btn-primary btn-sm" (click)="showAddForm.set(!showAddForm())">
        <i class="bi bi-plus-lg"></i> Add Stock
      </button>
    </div>

    <!-- ── Add Stock Form ── -->
    @if (showAddForm()) {
      <div class="card mb-3 border-primary">
        <div class="card-header bg-primary text-white py-2 fw-semibold">Add / Top-up Stock</div>
        <div class="card-body">
          <div class="row g-2 align-items-end">
            <div class="col-md-3">
              <label class="form-label mb-1">Product *</label>
              <select class="form-select form-select-sm" [(ngModel)]="addProductId">
                <option value="">Select product…</option>
                @for (p of products(); track p.id) {
                  <option [value]="p.id">{{ p.name }} ({{ p.sku }})</option>
                }
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label mb-1">Warehouse *</label>
              <select class="form-select form-select-sm" [(ngModel)]="addWarehouseId">
                <option value="">Select warehouse…</option>
                @for (w of warehouses(); track w.id) {
                  <option [value]="w.id">{{ w.name }}</option>
                }
              </select>
            </div>
            <div class="col-md-2">
              <label class="form-label mb-1">Quantity *</label>
              <input type="number" class="form-control form-control-sm" [(ngModel)]="addQty" min="1" />
            </div>
            <div class="col-md-auto">
              <button class="btn btn-success btn-sm"
                [disabled]="!addProductId || !addWarehouseId || addQty < 1 || adding()"
                (click)="addStock()">
                @if (adding()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                Save
              </button>
              <button class="btn btn-outline-secondary btn-sm ms-2" (click)="cancelAdd()">Cancel</button>
            </div>
          </div>
          <div class="form-text mt-1 text-muted">
            If the product already exists in that warehouse, the quantity will be added on top of the existing amount.
          </div>
        </div>
      </div>
    }

    <!-- ── Warehouse filter ── -->
    <div class="mb-3 d-flex gap-2 align-items-center">
      <label class="form-label mb-0">Filter by Warehouse:</label>
      <select class="form-select" style="width:220px;" [(ngModel)]="selectedWarehouse" (change)="load()">
        <option value="">All Warehouses</option>
        @for (w of warehouses(); track w.id) { <option [value]="w.id">{{ w.name }}</option> }
      </select>
    </div>

    @if (loading()) { <div class="text-center py-4"><div class="spinner-border text-primary"></div></div> }

    <!-- ── Inventory table ── -->
    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th sortable="productName"  [direction]="col()==='productName'  ? dir() : ''" (sort)="onSort($event)">Product{{ col()==='productName'  ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="productSKU"   [direction]="col()==='productSKU'   ? dir() : ''" (sort)="onSort($event)">SKU{{ col()==='productSKU'      ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="warehouseName"[direction]="col()==='warehouseName'? dir() : ''" (sort)="onSort($event)">Warehouse{{ col()==='warehouseName' ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="quantity"     [direction]="col()==='quantity'     ? dir() : ''" (sort)="onSort($event)">Quantity{{ col()==='quantity'     ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="lastUpdated"  [direction]="col()==='lastUpdated'  ? dir() : ''" (sort)="onSort($event)">Last Updated{{ col()==='lastUpdated' ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (item of sorted(); track item.id) {
              <tr>
                <td>{{ item.productName }}</td>
                <td><code>{{ item.productSKU }}</code></td>
                <td>{{ item.warehouseName }}</td>
                <td>{{ item.quantity }}</td>
                <td>{{ item.lastUpdated | date:'short' }}</td>
                <td>
                  @if (editing() === item.id) {
                    <input type="number" class="form-control form-control-sm d-inline"
                      style="width:80px;" [(ngModel)]="editQty" min="0" />
                    <button class="btn btn-success btn-sm ms-1" (click)="saveQty(item.id)">✓</button>
                    <button class="btn btn-outline-secondary btn-sm ms-1" (click)="editing.set('')">✕</button>
                  } @else {
                    <button class="btn btn-outline-primary btn-sm" (click)="startEdit(item)"
                      title="Set exact quantity"><i class="bi bi-pencil"></i></button>
                  }
                </td>
              </tr>
            }
            @empty {
              <tr><td colspan="6" class="text-center text-muted py-3">No inventory records.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class InventoryListComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  private _inventory = signal<Inventory[]>([]);
  warehouses = signal<Warehouse[]>([]);
  products = signal<Product[]>([]);
  loading = signal(false);
  adding = signal(false);
  showAddForm = signal(false);
  col = signal<string>('productName');
  dir = signal<'asc' | 'desc'>('asc');

  selectedWarehouse = '';
  editing = signal('');
  editQty = 0;

  addProductId = '';
  addWarehouseId = '';
  addQty = 1;

  sorted = computed(() => {
    const c = this.col(), d = this.dir(), list = [...this._inventory()];
    return list.sort((a, b) => {
      const av = (a as any)[c] ?? '', bv = (b as any)[c] ?? '';
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return d === 'asc' ? cmp : -cmp;
    });
  });

  inventory = this.sorted;

  onSort(e: SortEvent) { this.col.set(e.column); this.dir.set(e.direction); }

  ngOnInit() {
    this.api.getWarehouses().subscribe(w => this.warehouses.set(w));
    this.api.getProducts().subscribe(p => this.products.set(p));
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.getInventory(this.selectedWarehouse || undefined).subscribe({
      next: i => { this._inventory.set(i); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  addStock() {
    this.adding.set(true);
    this.api.upsertInventory(this.addProductId, this.addWarehouseId, this.addQty).subscribe({
      next: () => { this.toast.show('Stock added successfully'); this.cancelAdd(); this.load(); },
      error: () => { this.toast.show('Failed to add stock', 'error'); this.adding.set(false); }
    });
  }

  cancelAdd() {
    this.showAddForm.set(false);
    this.addProductId = '';
    this.addWarehouseId = '';
    this.addQty = 1;
    this.adding.set(false);
  }

  startEdit(item: Inventory) { this.editing.set(item.id); this.editQty = item.quantity; }

  saveQty(id: string) {
    this.api.updateInventory(id, this.editQty).subscribe({
      next: () => { this.toast.show('Quantity updated'); this.editing.set(''); this.load(); },
      error: () => this.toast.show('Update failed', 'error')
    });
  }
}
