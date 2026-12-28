import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  ShieldCheck,
  ArrowRight,
  Lock,
  Mail,
  User as UserIcon,
  Shield,
  UserCheck,
  Bot,
  Sparkles,
} from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { UserRole } from '../../core/models/types';
import { fadeInUp } from '../../core/animations/motion';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  animations: [fadeInUp],
  template: `
    <div class="flex min-h-screen items-center justify-center px-4 py-12">
      <div @fadeInUp class="w-full max-w-[460px]">
        <!-- Logo Header -->
        <div class="mb-7 text-center">
          <div
            class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 shadow-[0_0_40px_-4px_rgba(99,102,241,0.65)]"
          >
            <lucide-icon [img]="ShieldCheck" class="h-7 w-7 text-white" />
          </div>
          <h1 class="text-3xl font-extrabold tracking-tight text-white">AgentGuard</h1>
          <p class="mt-1.5 text-sm text-zinc-400">
            Enterprise AI Agent Governance &amp; Lifecycle Control Plane
          </p>
        </div>

        <!-- Frosted Glass Auth Card -->
        <div class="glass-card p-7 sm:p-8">
          <!-- Mode Toggle -->
          <div class="mb-6 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              (click)="setMode('login')"
              class="rounded-lg py-2 text-sm font-semibold transition-all duration-200"
              [ngClass]="
                mode() === 'login'
                  ? 'bg-gradient-to-r from-indigo-500/80 to-violet-500/80 text-white shadow-glow-indigo'
                  : 'text-zinc-400 hover:text-white'
              "
            >
              Sign In
            </button>
            <button
              type="button"
              (click)="setMode('register')"
              class="rounded-lg py-2 text-sm font-semibold transition-all duration-200"
              [ngClass]="
                mode() === 'register'
                  ? 'bg-gradient-to-r from-indigo-500/80 to-violet-500/80 text-white shadow-glow-indigo'
                  : 'text-zinc-400 hover:text-white'
              "
            >
              Create Account
            </button>
          </div>

          <!-- 1-Click Demo Role Autofill (Login mode) -->
          @if (mode() === 'login') {
            <div class="mb-6">
              <div class="mb-2.5 flex items-center justify-between">
                <span
                  class="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-400"
                >
                  <lucide-icon [img]="Sparkles" class="h-3 w-3 text-cyan-400" />
                  1-Click Demo Roles
                </span>
                <span class="font-mono text-[10px] text-zinc-500">Seeded accounts</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  (click)="fillDemo('admin')"
                  class="group flex flex-col items-center gap-1.5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-2 py-2.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/60 hover:bg-indigo-500/20"
                >
                  <lucide-icon [img]="Shield" class="h-4 w-4 text-indigo-300" />
                  <span class="text-xs font-semibold text-indigo-100">Admin</span>
                </button>
                <button
                  type="button"
                  (click)="fillDemo('approver')"
                  class="group flex flex-col items-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-2 py-2.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/60 hover:bg-amber-500/20"
                >
                  <lucide-icon [img]="UserCheck" class="h-4 w-4 text-amber-300" />
                  <span class="text-xs font-semibold text-amber-100">Approver</span>
                </button>
                <button
                  type="button"
                  (click)="fillDemo('owner')"
                  class="group flex flex-col items-center gap-1.5 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-2 py-2.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/60 hover:bg-cyan-500/20"
                >
                  <lucide-icon [img]="Bot" class="h-4 w-4 text-cyan-300" />
                  <span class="text-xs font-semibold text-cyan-100">Owner</span>
                </button>
              </div>
            </div>
          }

          <!-- Auth Form -->
          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
            @if (mode() === 'register') {
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Full Name</label>
                <div class="relative">
                  <lucide-icon
                    [img]="UserIcon"
                    [size]="16"
                    class="pointer-events-none absolute left-3.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center text-zinc-500"
                  />
                  <input
                    type="text"
                    formControlName="name"
                    placeholder="Alex Morgan"
                    class="glass-input !pl-11"
                  />
                </div>
              </div>
            }

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Work Email</label>
              <div class="relative">
                <lucide-icon
                  [img]="Mail"
                  [size]="16"
                  class="pointer-events-none absolute left-3.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center text-zinc-500"
                />
                <input
                  type="email"
                  formControlName="email"
                  placeholder="name@company.com"
                  class="glass-input !pl-11"
                />
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Password</label>
              <div class="relative">
                <lucide-icon
                  [img]="Lock"
                  [size]="16"
                  class="pointer-events-none absolute left-3.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center text-zinc-500"
                />
                <input
                  type="password"
                  formControlName="password"
                  placeholder="••••••••"
                  class="glass-input !pl-11 font-mono"
                />
              </div>
            </div>

            @if (mode() === 'register') {
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Role</label>
                <select formControlName="role" class="glass-select">
                  <option value="owner">Owner (Register &amp; Simulate Agents)</option>
                  <option value="approver">Approver (Approve Promotions &amp; Actions)</option>
                  <option value="admin">Admin (Full Policy &amp; Control Plane Access)</option>
                </select>
              </div>
            }

            @if (errorMsg()) {
              <div
                class="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200"
              >
                {{ errorMsg() }}
              </div>
            }

            <button type="submit" [disabled]="loading()" class="btn-primary mt-2 w-full py-3">
              @if (loading()) {
                <span
                  class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                ></span>
                <span>Authenticating...</span>
              } @else {
                <span>{{ mode() === 'login' ? 'Enter Control Plane' : 'Create Account' }}</span>
                <lucide-icon [img]="ArrowRight" class="h-4 w-4" />
              }
            </button>
          </form>
        </div>

        <p class="mt-5 text-center font-mono text-[11px] text-zinc-500">
          Protected by JWT Auth · RBAC Enforcement · Append-Only Audit Ledger
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  readonly ShieldCheck = ShieldCheck;
  readonly ArrowRight = ArrowRight;
  readonly Lock = Lock;
  readonly Mail = Mail;
  readonly UserIcon = UserIcon;
  readonly Shield = Shield;
  readonly UserCheck = UserCheck;
  readonly Bot = Bot;
  readonly Sparkles = Sparkles;

  readonly form = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['owner' as UserRole],
  });

  setMode(mode: 'login' | 'register') {
    this.mode.set(mode);
    this.errorMsg.set('');
    const nameCtrl = this.form.controls.name;
    if (mode === 'register') {
      nameCtrl.setValidators([Validators.required, Validators.minLength(2)]);
    } else {
      nameCtrl.clearValidators();
    }
    nameCtrl.updateValueAndValidity();
  }

  fillDemo(role: UserRole) {
    const creds: Record<UserRole, { email: string; password: string }> = {
      admin: { email: 'admin@agentguard.ai', password: 'Admin@123' },
      approver: { email: 'approver@agentguard.ai', password: 'Approver@123' },
      owner: { email: 'owner@agentguard.ai', password: 'Owner@123' },
    };
    this.form.patchValue(creds[role]);
    this.errorMsg.set('');
    this.toast.info(`Loaded ${role.toUpperCase()} credentials`, 'Click "Enter Control Plane" to sign in.');
  }

  submit() {
    if (this.form.invalid) {
      this.errorMsg.set('Please complete all required fields with valid values.');
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');
    const { name, email, password, role } = this.form.getRawValue();

    const req$ =
      this.mode() === 'login'
        ? this.auth.login(email, password)
        : this.auth.register({ name, email, password, role });

    req$.subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.success(`Welcome, ${res.user.name}`, `Signed in as ${res.user.role.toUpperCase()}.`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Unable to authenticate. Check backend server and credentials.');
      },
    });
  }
}
