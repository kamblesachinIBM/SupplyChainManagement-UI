import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

const BASE = 'https://localhost:7086/api';

export interface Product { id: string; name: string; sku: string; description: string; category: string; unitPrice: number; unitOfMeasure: string; createdAt: string; }
export interface Warehouse { id: string; name: string; location: string; capacity: number; createdAt: string; }
export interface Inventory { id: string; productId: string; productName: string; productSKU: string; warehouseId: string; warehouseName: string; quantity: number; lastUpdated: string; }
export interface ProductTransfer { id: string; productId: string; productName: string; sourceWarehouseId: string; sourceWarehouseName: string; destWarehouseId: string; destWarehouseName: string; quantity: number; transferDate: string; status: string; notes: string; }
export interface StockLevel { productId: string; productName: string; productSKU: string; category: string; warehouseId: string; warehouseName: string; quantity: number; isLowStock: boolean; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // Products
  getProducts = () => this.http.get<Product[]>(`${BASE}/products`);
  getProduct = (id: string) => this.http.get<Product>(`${BASE}/products/${id}`);
  createProduct = (p: Partial<Product>) => this.http.post<Product>(`${BASE}/products`, p);
  updateProduct = (id: string, p: Partial<Product>) => this.http.put(`${BASE}/products/${id}`, { id, ...p });
  deleteProduct = (id: string) => this.http.delete(`${BASE}/products/${id}`);

  // Warehouses
  getWarehouses = () => this.http.get<Warehouse[]>(`${BASE}/warehouses`);
  getWarehouse = (id: string) => this.http.get<Warehouse>(`${BASE}/warehouses/${id}`);
  createWarehouse = (w: Partial<Warehouse>) => this.http.post<Warehouse>(`${BASE}/warehouses`, w);
  updateWarehouse = (id: string, w: Partial<Warehouse>) => this.http.put(`${BASE}/warehouses/${id}`, { id, ...w });
  deleteWarehouse = (id: string) => this.http.delete(`${BASE}/warehouses/${id}`);

  // Inventory
  getInventory = (warehouseId?: string) => warehouseId
    ? this.http.get<Inventory[]>(`${BASE}/inventory/warehouse/${warehouseId}`)
    : this.http.get<Inventory[]>(`${BASE}/inventory`);
  upsertInventory = (productId: string, warehouseId: string, quantity: number) =>
    this.http.post(`${BASE}/inventory`, { productId, warehouseId, quantity });
  updateInventory = (id: string, quantity: number) =>
    this.http.put(`${BASE}/inventory/${id}`, { id, quantity });

  // Transfers
  getTransfers = () => this.http.get<ProductTransfer[]>(`${BASE}/transfers`);
  getTransfersByWarehouse = (id: string) => this.http.get<ProductTransfer[]>(`${BASE}/transfers/warehouse/${id}`);
  createTransfer = (t: { productId: string; sourceWarehouseId: string; destWarehouseId: string; quantity: number; notes: string }) =>
    this.http.post<ProductTransfer>(`${BASE}/transfers`, t);

  // Stock Levels
  getStockLevels = () => this.http.get<StockLevel[]>(`${BASE}/stocklevels`);
  getLowStock = (threshold = 10) => this.http.get<StockLevel[]>(`${BASE}/stocklevels/low-stock`, { params: new HttpParams().set('threshold', threshold) });

  // Reports
  downloadReport(type: string, format: string, params: Record<string, string>): Observable<Blob> {
    let httpParams = new HttpParams().set('format', format);
    Object.entries(params).forEach(([k, v]) => { if (v) httpParams = httpParams.set(k, v); });
    return this.http.get(`${BASE}/reports/${type}`, { params: httpParams, responseType: 'blob' });
  }
}
