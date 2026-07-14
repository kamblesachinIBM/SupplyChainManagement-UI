import { Injectable, signal } from '@angular/core';

export interface Toast { message: string; type: 'success' | 'error' | 'info'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts = signal<Toast[]>([]);

  show(message: string, type: Toast['type'] = 'success'): void {
    this.toasts.update(t => [...t, { message, type }]);
    setTimeout(() => this.dismiss(0), 4000);
  }

  dismiss(index: number): void {
    this.toasts.update(t => t.filter((_, i) => i !== index));
  }
}
