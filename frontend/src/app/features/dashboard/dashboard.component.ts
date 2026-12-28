import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Bot,
  AlertTriangle,
  ShieldAlert,
  ClipboardCheck,
  ArrowUpRight,
  Activity,
  RefreshCw,
  FlaskConical,
  Layers,
} from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { AgentStatus, AnalyticsSummary, RiskTier } from '../../core/models/types';
import { fadeInUp, staggerFadeInUp } from '../../core/animations/motion';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  animations: [fadeInUp, staggerFadeInUp],
  template: `
    <div class="space-y-7">
      <!-- Page Header -->
      <div @fadeInUp class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
            Executive Telemetry
          </p>
          <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Overview Dashboard
          </h1>
          <p class="mt-1 text-sm text-zinc-400">
            Live enterprise fleet posture aggregated directly from MongoDB pipelines.
          </p>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            (click)="load()"
            [disabled]="loading()"
            class="btn-secondary"
          >
            <lucide-icon [img]="RefreshCw" class="h-4 w-4" [class.animate-spin]="loading()" />
            <span>Refresh</span>
          </button>
          <a routerLink="/simulator" class="btn-primary">
            <lucide-icon [img]="FlaskConical" class="h-4 w-4" />
            <span>Run Simulator</span>
          </a>
        </div>
      </div>

      @if (loading() && !summary()) {
        <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          @for (i of [1, 2, 3, 4]; track i) {
            <div class="glass-card h-36 animate-pulse bg-white/[0.03]"></div>
          }
        </div>
      } @else {
        @if (summary(); as s) {
        <!-- 4 Glowing KPI Stat Cards -->
        <div
          [@staggerFadeInUp]="s.totalAgents"
          class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          <!-- Total Agents -->
          <div class="glass-card-hover group p-5">
            <div class="flex items-start justify-between">
              <div
                class="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-300 shadow-[0_0_20px_-6px_rgba(99,102,241,0.5)]"
              >
                <lucide-icon [img]="Bot" class="h-5 w-5" />
              </div>
              <span class="status-dot bg-emerald-400" title="Fleet online"></span>
            </div>
            <p class="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Total AI Agents
            </p>
            <div class="mt-1 flex items-baseline justify-between">
              <p class="font-mono text-3xl font-bold text-white">{{ s.totalAgents }}</p>
              <a
                routerLink="/agents"
                class="inline-flex items-center gap-0.5 text-xs font-medium text-indigo-300 transition group-hover:text-indigo-200"
              >
                Directory <lucide-icon [img]="ArrowUpRight" class="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <!-- Orphan Agents -->
          <div class="glass-card-hover group p-5">
            <div class="flex items-start justify-between">
              <div
                class="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/15 text-rose-300 shadow-[0_0_20px_-6px_rgba(244,63,94,0.5)]"
              >
                <lucide-icon [img]="AlertTriangle" class="h-5 w-5" />
              </div>
              @if (s.orphanCount > 0) {
                <span class="status-dot bg-rose-400"></span>
              }
            </div>
            <p class="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Orphan Agents
            </p>
            <div class="mt-1 flex items-baseline justify-between">
              <p class="font-mono text-3xl font-bold text-white">{{ s.orphanCount }}</p>
              <span class="text-xs text-rose-300/90">Missing owner</span>
            </div>
          </div>

          <!-- Blocked Actions -->
          <div class="glass-card-hover group p-5">
            <div class="flex items-start justify-between">
              <div
                class="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/15 text-cyan-300 shadow-[0_0_20px_-6px_rgba(6,182,212,0.5)]"
              >
                <lucide-icon [img]="ShieldAlert" class="h-5 w-5" />
              </div>
              <span class="font-mono text-[10px] uppercase tracking-wider text-cyan-300/80"
                >Enforced</span
              >
            </div>
            <p class="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Blocked Actions
            </p>
            <div class="mt-1 flex items-baseline justify-between">
              <p class="font-mono text-3xl font-bold text-white">{{ s.blockedActionsCount }}</p>
              <a
                routerLink="/audit-policies"
                class="inline-flex items-center gap-0.5 text-xs font-medium text-cyan-300 transition group-hover:text-cyan-200"
              >
                Logs <lucide-icon [img]="ArrowUpRight" class="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <!-- Pending Approvals -->
          <div class="glass-card-hover group p-5">
            <div class="flex items-start justify-between">
              <div
                class="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/15 text-amber-300 shadow-[0_0_20px_-6px_rgba(245,158,11,0.5)]"
              >
                <lucide-icon [img]="ClipboardCheck" class="h-5 w-5" />
              </div>
              @if (s.pendingApprovalsCount > 0) {
                <span class="status-dot bg-amber-400"></span>
              }
            </div>
            <p class="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Pending Approvals
            </p>
            <div class="mt-1 flex items-baseline justify-between">
              <p class="font-mono text-3xl font-bold text-white">{{ s.pendingApprovalsCount }}</p>
              <a
                routerLink="/approvals"
                class="inline-flex items-center gap-0.5 text-xs font-medium text-amber-300 transition group-hover:text-amber-200"
              >
                Review <lucide-icon [img]="ArrowUpRight" class="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <!-- Distribution Bars + Risk Mix -->
        <div class="grid gap-5 lg:grid-cols-3">
          <!-- Lifecycle Stage Distribution -->
          <div @fadeInUp class="glass-card p-6 lg:col-span-2">
            <div class="mb-5 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <lucide-icon [img]="Layers" class="h-5 w-5 text-indigo-400" />
                <h2 class="text-base font-bold text-white">Lifecycle Stage Distribution</h2>
              </div>
              <a routerLink="/pipeline" class="text-xs font-medium text-indigo-300 hover:text-indigo-200">
                Open Pipeline &rarr;
              </a>
            </div>

            <div class="space-y-4">
              @for (stage of stages; track stage.key) {
                <div>
                  <div class="mb-1.5 flex items-center justify-between text-sm">
                    <span class="flex items-center gap-2.5 font-medium text-zinc-200">
                      <span class="h-2.5 w-2.5 rounded-full" [ngClass]="stage.dot"></span>
                      {{ stage.label }}
                    </span>
                    <span class="font-mono text-xs text-zinc-400">
                      {{ s.agentsByStage[stage.key] || 0 }} agents · {{ pct(s.agentsByStage[stage.key] || 0, s.totalAgents) }}%
                    </span>
                  </div>
                  <div class="h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      class="h-full rounded-full transition-all duration-700 ease-out"
                      [ngClass]="stage.bar"
                      [style.width.%]="pct(s.agentsByStage[stage.key] || 0, s.totalAgents)"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Risk Tier & Decision Breakdown -->
          <div @fadeInUp class="glass-card p-6">
            <h2 class="mb-5 text-base font-bold text-white">Risk Tier Exposure</h2>
            <div class="space-y-3.5">
              @for (tier of riskTiers; track tier.key) {
                <div class="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                  <div class="flex items-center justify-between">
                    <span class="text-sm font-semibold" [ngClass]="tier.text">{{ tier.label }} Risk</span>
                    <span class="font-mono text-sm font-bold text-white">
                      {{ s.agentsByRisk[tier.key] || 0 }}
                    </span>
                  </div>
                  <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      class="h-full rounded-full transition-all duration-700 ease-out"
                      [ngClass]="tier.bar"
                      [style.width.%]="pct(s.agentsByRisk[tier.key] || 0, s.totalAgents)"
                    ></div>
                  </div>
                </div>
              }
            </div>

            <div class="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
              <div>
                <p class="font-mono text-lg font-bold text-emerald-400">
                  {{ s.decisionBreakdown.ALLOWED || 0 }}
                </p>
                <p class="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Allowed</p>
              </div>
              <div>
                <p class="font-mono text-lg font-bold text-amber-400">
                  {{ s.decisionBreakdown.ESCALATED || 0 }}
                </p>
                <p class="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Escalated</p>
              </div>
              <div>
                <p class="font-mono text-lg font-bold text-rose-400">
                  {{ s.decisionBreakdown.BLOCKED || 0 }}
                </p>
                <p class="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Blocked</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Governance Activity -->
        <div @fadeInUp class="glass-card overflow-hidden">
          <div class="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div class="flex items-center gap-2.5">
              <lucide-icon [img]="Activity" class="h-5 w-5 text-cyan-400" />
              <h2 class="text-base font-bold text-white">Recent Immutable Activity</h2>
            </div>
            <a routerLink="/audit-policies" class="text-xs font-medium text-cyan-300 hover:text-cyan-200">
              Full Audit Trail &rarr;
            </a>
          </div>

          <div class="divide-y divide-white/[0.06]">
            @for (item of s.recentActivity; track item._id) {
              <div
                class="flex flex-col gap-2 px-6 py-4 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between"
              >
                <div class="flex min-w-0 items-start gap-3">
                  <span
                    class="status-dot mt-1.5"
                    [ngClass]="{
                      'bg-emerald-400': item.decision === 'ALLOWED',
                      'bg-rose-400': item.decision === 'BLOCKED',
                      'bg-amber-400': item.decision === 'ESCALATED',
                      'bg-indigo-400': item.decision === 'INFO'
                    }"
                  ></span>
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-semibold text-white">{{ item.agentName }}</span>
                      <span
                        class="rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                        [ngClass]="{
                          'border-emerald-500/30 bg-emerald-500/10 text-emerald-300': item.decision === 'ALLOWED',
                          'border-rose-500/30 bg-rose-500/10 text-rose-300': item.decision === 'BLOCKED',
                          'border-amber-500/30 bg-amber-500/10 text-amber-300': item.decision === 'ESCALATED',
                          'border-indigo-500/30 bg-indigo-500/10 text-indigo-300': item.decision === 'INFO'
                        }"
                      >
                        {{ item.actionType }}
                      </span>
                    </div>
                    <p class="mt-0.5 text-xs leading-relaxed text-zinc-400">{{ item.details }}</p>
                  </div>
                </div>
                <div class="shrink-0 pl-5 sm:pl-0 sm:text-right">
                  <p class="text-xs font-medium text-zinc-300">{{ item.actorName }}</p>
                  <p class="font-mono text-[11px] text-zinc-500">
                    {{ item.timestamp | date: 'MMM d, HH:mm' }}
                  </p>
                </div>
              </div>
            } @empty {
              <div class="px-6 py-10 text-center text-sm text-zinc-500">
                No audit activity recorded yet.
              </div>
            }
          </div>
        </div>
        }
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly summary = signal<AnalyticsSummary | null>(null);

  readonly Bot = Bot;
  readonly AlertTriangle = AlertTriangle;
  readonly ShieldAlert = ShieldAlert;
  readonly ClipboardCheck = ClipboardCheck;
  readonly ArrowUpRight = ArrowUpRight;
  readonly Activity = Activity;
  readonly RefreshCw = RefreshCw;
  readonly FlaskConical = FlaskConical;
  readonly Layers = Layers;

  readonly stages: { key: AgentStatus; label: string; dot: string; bar: string }[] = [
    { key: 'Live', label: 'Live (Production)', dot: 'bg-emerald-400', bar: 'bg-gradient-to-r from-emerald-500 to-cyan-400' },
    { key: 'Testing', label: 'Testing & Eval', dot: 'bg-amber-400', bar: 'bg-gradient-to-r from-amber-500 to-orange-400' },
    { key: 'Draft', label: 'Draft (Sandbox)', dot: 'bg-slate-400', bar: 'bg-gradient-to-r from-slate-500 to-indigo-400' },
    { key: 'Retired', label: 'Retired (Revoked)', dot: 'bg-rose-400', bar: 'bg-gradient-to-r from-rose-500 to-pink-500' },
  ];

  readonly riskTiers: { key: RiskTier; label: string; text: string; bar: string }[] = [
    { key: 'High', label: 'High', text: 'text-rose-300', bar: 'bg-gradient-to-r from-rose-500 to-orange-400' },
    { key: 'Medium', label: 'Medium', text: 'text-amber-300', bar: 'bg-gradient-to-r from-amber-500 to-yellow-400' },
    { key: 'Low', label: 'Low', text: 'text-emerald-300', bar: 'bg-gradient-to-r from-emerald-500 to-teal-400' },
  ];

  readonly totalEvaluated = computed(() => {
    const d = this.summary()?.decisionBreakdown;
    if (!d) return 0;
    return (d.ALLOWED || 0) + (d.BLOCKED || 0) + (d.ESCALATED || 0);
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getAnalyticsSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load analytics', 'Ensure the Express API and MongoDB are running.');
      },
    });
  }

  pct(count: number, total: number): number {
    if (!total) return 0;
    return Math.round((count / total) * 100);
  }
}
