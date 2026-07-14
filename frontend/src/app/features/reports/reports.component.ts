import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Warehouse } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-header"><h3 class="mb-0">Reports</h3></div>
    <div class="card" style="max-width:600px;"><div class="card-body">
      <div class="mb-3">
        <label class="form-label fw-semibold">Report Type</label>
        <select class="form-select" [(ngModel)]="reportType">
          <option value="inventory">Inventory Summary</option>
          <option value="transfers">Transfer History</option>
          <option value="low-stock">Low Stock Alert</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label fw-semibold">Format</label>
        <div class="btn-group w-100">
          <button class="btn" [class]="format==='pdf'?'btn-primary':'btn-outline-primary'" (click)="format='pdf'"><i class="bi bi-filetype-pdf"></i> PDF</button>
          <button class="btn" [class]="format==='excel'?'btn-success':'btn-outline-success'" (click)="format='excel'"><i class="bi bi-file-earmark-spreadsheet"></i> Excel</button>
        </div>
      </div>
      @if (reportType !== 'low-stock') {
        <div class="row">
          <div class="col mb-3">
            <label class="form-label">Warehouse (optional)</label>
            <select class="form-select" [(ngModel)]="warehouseId">
              <option value="">All Warehouses</option>
              @for (w of warehouses(); track w.id) { <option [value]="w.id">{{ w.name }}</option> }
            </select>
          </div>
        </div>
        <div class="row">
          <div class="col mb-3"><label class="form-label">Start Date</label><input type="date" class="form-control" [(ngModel)]="startDate" /></div>
          <div class="col mb-3"><label class="form-label">End Date</label><input type="date" class="form-control" [(ngModel)]="endDate" /></div>
        </div>
      }
      @if (reportType === 'low-stock') {
        <div class="mb-3">
          <label class="form-label">Low Stock Threshold</label>
          <input type="number" class="form-control" [(ngModel)]="threshold" min="1" />
        </div>
      }
      <button class="btn btn-primary w-100" (click)="download()" [disabled]="loading()">
        @if (loading()) { <span class="spinner-border spinner-border-sm me-2"></span> Generating… }
        @else { <i class="bi bi-download me-2"></i> Download Report }
      </button>
    </div></div>
  `
})
export class ReportsComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  warehouses = signal<Warehouse[]>([]);
  loading = signal(false);

  reportType = 'inventory';
  format = 'pdf';
  warehouseId = '';
  startDate = '';
  endDate = new Date().toISOString().slice(0, 10); // default to today
  threshold = 10;

  ngOnInit() { this.api.getWarehouses().subscribe(w => this.warehouses.set(w)); }

  download() {
    this.loading.set(true);
    const params: Record<string, string> = {};
    if (this.warehouseId) params['warehouseId'] = this.warehouseId;
    if (this.startDate) params['startDate'] = this.startDate;
    if (this.endDate) params['endDate'] = this.endDate;
    if (this.reportType === 'low-stock') params['threshold'] = String(this.threshold);

    this.api.downloadReport(this.reportType, this.format, params).subscribe({
      next: blob => {
        const ext = this.format === 'excel' ? 'xlsx' : 'pdf';
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${this.reportType}-report.${ext}`; a.click();
        URL.revokeObjectURL(url);
        this.loading.set(false);
        this.toast.show('Report downloaded');
      },
      error: () => { this.toast.show('Report generation failed', 'error'); this.loading.set(false); }
    });
  }
}
