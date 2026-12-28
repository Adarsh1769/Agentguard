import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import {
  LucideAngularModule,
  ShieldCheck,
  LayoutDashboard,
  Bot,
  GitBranch,
  FlaskConical,
  ClipboardCheck,
  ScrollText,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';

interface NavItem {
  label: string;
  route: string;
  icon: typeof LayoutDashboard;
  badge?: boolean;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, LucideAngularModule],
  template: `
    <div class="flex min-h-screen">
      <!-- Mobile top bar -->
      <header
        class="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#09090B]/80 px-4 backdrop-blur-xl lg:hidden"
      >
        <div class="flex items-center gap-2.5">
          <div
            class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-glow-indigo"
          >
            <lucide-icon [img]="ShieldCheck" class="h-5 w-5 text-white" />
          </div>
          <span class="text-base font-bold tracking-tight text-white">AgentGuard</span>
        </div>
        <button
          type="button"
          (click)="mobileOpen.set(!mobileOpen())"
          class="rounded-xl border border-white/10 bg-white/5 p-2 text-zinc-200 transition hover:bg-white/10"
        >
          <lucide-icon [img]="mobileOpen() ? X : Menu" class="h-5 w-5" />
        </button>
      </header>

      <!-- Mobile backdrop -->
      @if (mobileOpen()) {
        <div
          class="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
          (click)="mobileOpen.set(false)"
        ></div>
      }

      <!-- Fixed Liquid Glass Sidebar -->
      <aside
        class="fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-[#0B0B10]/80 backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0"
        [class.translate-x-0]="mobileOpen()"
        [class.-translate-x-full]="!mobileOpen()"
      >
        <!-- Subtle top glow line -->
        <div
          class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"
        ></div>

        <!-- Brand -->
        <div class="flex items-center gap-3 px-6 pb-6 pt-7">
          <div
            class="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 shadow-glow-indigo"
          >
            <lucide-icon [img]="ShieldCheck" class="h-6 w-6 text-white" />
            <span
              class="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B0B10] bg-emerald-400"
            ></span>
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h1 class="text-lg font-extrabold tracking-tight text-white">AgentGuard</h1>
              <span
                class="rounded-md border border-indigo-400/30 bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-300"
                >v1</span
              >
            </div>
            <p class="text-xs font-medium text-zinc-400">AI Governance Control Plane</p>
          </div>
        </div>

        <!-- Nav Label -->
        <div class="px-6 pb-2.5">
          <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Command Surface
          </p>
        </div>

        <!-- Liquid Sliding Pill Navigation -->
        <nav class="relative flex-1 px-3.5">
          <div class="relative flex flex-col gap-1.5">
            <!-- Smooth Sliding Glowing Active Pill -->
            <div
              class="pointer-events-none absolute inset-x-0 top-0 h-11 rounded-xl border border-indigo-400/35 bg-gradient-to-r from-indigo-500/25 via-violet-500/15 to-cyan-500/10 shadow-[0_0_24px_-4px_rgba(99,102,241,0.5),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-300 ease-out"
              [style.transform]="'translateY(' + activeIndex() * 50 + 'px)'"
              [style.opacity]="activeIndex() >= 0 ? '1' : '0'"
            >
              <span
                class="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-cyan-400 to-indigo-400 shadow-[0_0_12px_rgba(34,211,238,0.85)]"
              ></span>
            </div>

            @for (item of navItems; track item.route; let i = $index) {
              <a
                [routerLink]="item.route"
                (click)="mobileOpen.set(false)"
                class="group relative z-10 flex h-11 items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors duration-200"
                [ngClass]="
                  activeIndex() === i
                    ? 'text-white'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                "
              >
                <span class="flex items-center gap-3">
                  <lucide-icon
                    [img]="item.icon"
                    class="h-[18px] w-[18px] transition-all duration-200"
                    [ngClass]="
                      activeIndex() === i
                        ? 'text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.65)]'
                        : 'text-zinc-400 group-hover:text-indigo-300'
                    "
                  />
                  <span>{{ item.label }}</span>
                </span>

                @if (item.badge && api.pendingApprovalsCount() > 0) {
                  <span class="relative inline-flex items-center">
                    <span
                      class="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-50"
                    ></span>
                    <span
                      class="relative inline-flex min-w-[22px] items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/20 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-300"
                    >
                      {{ api.pendingApprovalsCount() }}
                    </span>
                  </span>
                }
              </a>
            }
          </div>
        </nav>

        <!-- Gemini Guardrail Status Pill -->
        <div class="mx-3.5 mb-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div class="flex items-center gap-2">
            <lucide-icon [img]="Sparkles" class="h-3.5 w-3.5 text-indigo-400" />
            <span class="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-300"
              >Guardrail Engine</span
            >
          </div>
          <p class="mt-1 text-[11px] leading-relaxed text-zinc-400">
            Deterministic rules + AI compliance summaries active.
          </p>
        </div>

        <!-- User Profile Footer -->
        <div class="border-t border-white/10 p-3.5">
          <div class="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] p-2.5">
            <div class="flex min-w-0 items-center gap-2.5">
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-violet-500/30 font-semibold text-indigo-200 ring-1 ring-white/15"
              >
                {{ userInitials() }}
              </div>
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-white">{{ auth.user()?.name }}</p>
                <span
                  class="inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                  [ngClass]="{
                    'bg-indigo-500/20 text-indigo-300': auth.user()?.role === 'admin',
                    'bg-amber-500/20 text-amber-300': auth.user()?.role === 'approver',
                    'bg-cyan-500/20 text-cyan-300': auth.user()?.role === 'owner'
                  }"
                >
                  {{ auth.user()?.role }}
                </span>
              </div>
            </div>
            <button
              type="button"
              (click)="auth.logout()"
              title="Sign out"
              class="rounded-lg p-2 text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-300"
            >
              <lucide-icon [img]="LogOut" class="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Workspace -->
      <main class="min-w-0 flex-1 pt-16 lg:pl-72 lg:pt-0">
        <div class="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
})
export class ShellComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly mobileOpen = signal(false);
  readonly currentUrl = signal(this.router.url);

  readonly ShieldCheck = ShieldCheck;
  readonly LogOut = LogOut;
  readonly Menu = Menu;
  readonly X = X;
  readonly Sparkles = Sparkles;

  readonly navItems: NavItem[] = [
    { label: 'Overview Dashboard', route: '/dashboard', icon: LayoutDashboard },
    { label: 'Agent Directory', route: '/agents', icon: Bot },
    { label: 'Lifecycle Pipeline', route: '/pipeline', icon: GitBranch },
    { label: 'Action Simulator', route: '/simulator', icon: FlaskConical },
    { label: 'Approval Queue', route: '/approvals', icon: ClipboardCheck, badge: true },
    { label: 'Audit Trail & Policies', route: '/audit-policies', icon: ScrollText },
  ];

  readonly activeIndex = computed(() => {
    const url = this.currentUrl();
    return this.navItems.findIndex((item) => url.startsWith(item.route));
  });

  readonly userInitials = computed(() => {
    const name = this.auth.user()?.name ?? 'AG';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  });

  ngOnInit(): void {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.currentUrl.set(e.urlAfterRedirects));

    // Hydrate pending approvals badge count on shell mount
    this.api.getApprovals({ status: 'Pending' }).subscribe({ error: () => {} });
  }
}
