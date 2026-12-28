import { Injectable, signal } from '@angular/core';

export interface ToastItem {
  id: number;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  readonly toasts = signal<ToastItem[]>([]);

  show(type: ToastItem['type'], title: string, message?: string, duration = 4200): void {
    const id = ++this.counter;
    this.toasts.update((items) => [...items, { id, title, message, type }]);
    setTimeout(() => this.dismiss(id), duration);
  }

  success(title: string, message?: string) {
    this.show('success', title, message);
  }

  error(title: string, message?: string) {
    this.show('error', title, message, 5500);
  }

  warning(title: string, message?: string) {
    this.show('warning', title, message);
  }

  info(title: string, message?: string) {
    this.show('info', title, message);
  }

  dismiss(id: number): void {
    this.toasts.update((items) => items.filter((t) => t.id !== id));
  }
}
