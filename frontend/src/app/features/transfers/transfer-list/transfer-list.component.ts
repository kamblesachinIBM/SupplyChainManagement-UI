import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ApiService, ProductTransfer } from '../../../core/services/api.service';
import { SortableHeaderDirective, SortEvent } from '../../../shared/directives/sortable-header.directive';

@Component({
  selector: 'app-transfer-list',
  standalone: true,
  imports: [RouterLink, DatePipe, SortableHeaderDirective],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center">
      <h3 class="mb-0">Transfer History</h3>
      <a routerLink="/transfers/new" class="btn btn-primary btn-sm"><i class="bi bi-plus-lg"></i> New Transfer</a>
    </div>
    @if (loading()) { <div class="text-center py-4"><div class="spinner-border text-primary"></div></div> }
    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th sortable="productName"        [direction]="col()==='productName'        ? dir() : ''" (sort)="onSort($event)">Product{{ col()==='productName'        ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="sourceWarehouseName"[direction]="col()==='sourceWarehouseName'? dir() : ''" (sort)="onSort($event)">From{{ col()==='sourceWarehouseName'  ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="destWarehouseName"  [direction]="col()==='destWarehouseName'  ? dir() : ''" (sort)="onSort($event)">To{{ col()==='destWarehouseName'      ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="quantity"           [direction]="col()==='quantity'           ? dir() : ''" (sort)="onSort($event)">Qty{{ col()==='quantity'             ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="transferDate"       [direction]="col()==='transferDate'       ? dir() : ''" (sort)="onSort($event)">Date{{ col()==='transferDate'         ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="status"             [direction]="col()==='status'             ? dir() : ''" (sort)="onSort($event)">Status{{ col()==='status'             ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            @for (t of sorted(); track t.id) {
              <tr>
                <td>{{ t.productName }}</td>
                <td>{{ t.sourceWarehouseName }}</td>
                <td>{{ t.destWarehouseName }}</td>
                <td>{{ t.quantity }}</td>
                <td>{{ t.transferDate | date:'short' }}</td>
                <td><span class="badge" [class]="t.status === 'Completed' ? 'bg-success' : 'bg-secondary'">{{ t.status }}</span></td>
                <td class="text-muted small">{{ t.notes }}</td>
              </tr>
            }
            @empty { <tr><td colspan="7" class="text-center text-muted">No transfers found.</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class TransferListComponent implements OnInit {
  private api = inject(ApiService);

  private _transfers = signal<ProductTransfer[]>([]);
  loading = signal(false);
  col = signal<string>('transferDate');
  dir = signal<'asc' | 'desc'>('desc');   // newest first by default

  sorted = computed(() => {
    const c = this.col(), d = this.dir(), list = [...this._transfers()];
    return list.sort((a, b) => {
      const av = (a as any)[c] ?? '', bv = (b as any)[c] ?? '';
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return d === 'asc' ? cmp : -cmp;
    });
  });

  transfers = this.sorted;

  onSort(e: SortEvent) { this.col.set(e.column); this.dir.set(e.direction); }

  ngOnInit() {
    this.loading.set(true);
    this.api.getTransfers().subscribe({
      next: t => { this._transfers.set(t); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
