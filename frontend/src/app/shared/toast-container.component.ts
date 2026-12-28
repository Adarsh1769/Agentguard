import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { animate, style, transition, trigger } from '@angular/animations';
import {
  LucideAngularModule,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  X,
} from 'lucide-angular';
import { ToastService } from '../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  animations: [
    trigger('toastMotion', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(28px) scale(0.96)' }),
        animate(
          '280ms cubic-bezier(0.16, 1, 0.3, 1)',
          style({ opacity: 1, transform: 'translateX(0) scale(1)' })
        ),
      ]),
      transition(':leave', [
        animate(
          '180ms ease-in',
          style({ opacity: 0, transform: 'translateX(24px) scale(0.96)' })
        ),
      ]),
    ]),
  ],
  template: `
    <div class="pointer-events-none fixed right-5 top-5 z-50 flex w-full max-w-sm flex-col gap-2.5">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          @toastMotion
          class="pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-2xl backdrop-blur-2xl"
          [ngClass]="{
            'border-emerald-500/30 bg-emerald-950/75 text-emerald-100': toast.type === 'success',
            'border-rose-500/30 bg-rose-950/75 text-rose-100': toast.type === 'error',
            'border-amber-500/30 bg-amber-950/75 text-amber-100': toast.type === 'warning',
            'border-indigo-500/30 bg-indigo-950/75 text-indigo-100': toast.type === 'info'
          }"
        >
          <div class="mt-0.5 shrink-0">
            @if (toast.type === 'success') {
              <lucide-icon [img]="CheckCircle2" class="h-4 w-4 text-emerald-400" />
            } @else if (toast.type === 'error') {
              <lucide-icon [img]="XCircle" class="h-4 w-4 text-rose-400" />
            } @else if (toast.type === 'warning') {
              <lucide-icon [img]="AlertTriangle" class="h-4 w-4 text-amber-400" />
            } @else {
              <lucide-icon [img]="Info" class="h-4 w-4 text-indigo-400" />
            }
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold leading-tight">{{ toast.title }}</p>
            @if (toast.message) {
              <p class="mt-1 text-xs leading-relaxed text-zinc-300">{{ toast.message }}</p>
            }
          </div>
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            class="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <lucide-icon [img]="X" class="h-3.5 w-3.5" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
  readonly CheckCircle2 = CheckCircle2;
  readonly AlertTriangle = AlertTriangle;
  readonly XCircle = XCircle;
  readonly Info = Info;
  readonly X = X;
}
