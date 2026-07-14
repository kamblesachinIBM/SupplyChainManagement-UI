import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ApiService, Warehouse } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { SortableHeaderDirective, SortEvent } from '../../../shared/directives/sortable-header.directive';

@Component({
  selector: 'app-warehouse-list',
  standalone: true,
  imports: [RouterLink, DecimalPipe, SortableHeaderDirective],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center">
      <h3 class="mb-0">Warehouses</h3>
      <a routerLink="/warehouses/new" class="btn btn-primary btn-sm"><i class="bi bi-plus-lg"></i> New Warehouse</a>
    </div>
    @if (loading()) { <div class="text-center py-4"><div class="spinner-border text-primary"></div></div> }
    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th sortable="name"     [direction]="col()==='name'     ? dir() : ''" (sort)="onSort($event)">Name{{ col()==='name'     ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="location" [direction]="col()==='location' ? dir() : ''" (sort)="onSort($event)">Location{{ col()==='location' ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th sortable="capacity" [direction]="col()==='capacity' ? dir() : ''" (sort)="onSort($event)">Capacity{{ col()==='capacity' ? (dir()==='asc' ? ' ↑':' ↓') : ' ↕' }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (w of sorted(); track w.id) {
              <tr>
                <td>{{ w.name }}</td>
                <td>{{ w.location }}</td>
                <td>{{ w.capacity | number }}</td>
                <td>
                  <a [routerLink]="['/warehouses', w.id, 'edit']" class="btn btn-outline-secondary btn-sm me-1"><i class="bi bi-pencil"></i></a>
                  <button class="btn btn-outline-danger btn-sm" (click)="delete(w.id)"><i class="bi bi-trash"></i></button>
                </td>
              </tr>
            }
            @empty { <tr><td colspan="4" class="text-center text-muted">No warehouses.</td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class WarehouseListComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  private _warehouses = signal<Warehouse[]>([]);
  loading = signal(false);
  col = signal<string>('name');
  dir = signal<'asc' | 'desc'>('asc');

  sorted = computed(() => {
    const c = this.col(), d = this.dir(), list = [...this._warehouses()];
    return list.sort((a, b) => {
      const av = (a as any)[c] ?? '', bv = (b as any)[c] ?? '';
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return d === 'asc' ? cmp : -cmp;
    });
  });

  warehouses = this.sorted;

  onSort(e: SortEvent) { this.col.set(e.column); this.dir.set(e.direction); }

  ngOnInit() { this.load(); }
  load() {
    this.loading.set(true);
    this.api.getWarehouses().subscribe({ next: w => { this._warehouses.set(w); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  delete(id: string) {
    if (!confirm('Delete this warehouse?')) return;
    this.api.deleteWarehouse(id).subscribe({ next: () => { this.toast.show('Warehouse deleted'); this.load(); }, error: () => this.toast.show('Delete failed', 'error') });
  }
}
