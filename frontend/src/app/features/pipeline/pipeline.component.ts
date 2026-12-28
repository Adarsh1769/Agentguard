import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  ArrowRight,
  PowerOff,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Sparkles,
  RefreshCw,
} from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Agent, AgentStatus } from '../../core/models/types';
import { fadeInUp, staggerFadeInUp } from '../../core/animations/motion';

@Component({
  selector: 'app-pipeline',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  animations: [fadeInUp, staggerFadeInUp],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div @fadeInUp class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-400">
            Strict State Machine
          </p>
          <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Lifecycle Pipeline
          </h1>
          <p class="mt-1 text-sm text-zinc-400">
            Enforces <span class="font-mono text-zinc-200">Draft &rarr; Testing &rarr; Live &rarr; Retired</span>.
            Promotion to Live requires evaluation score &ge; 80 and Admin/Approver authorization.
          </p>
        </div>
        <button type="button" (click)="load()" [disabled]="loading()" class="btn-secondary">
          <lucide-icon [img]="RefreshCw" class="h-4 w-4" [class.animate-spin]="loading()" />
          <span>Sync State</span>
        </button>
      </div>

      <!-- Summary Stage Pills -->
      <div @fadeInUp class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        @for (s of stageOrder; track s) {
          <div class="glass-card flex items-center justify-between px-4 py-3.5">
            <div class="flex items-center gap-2.5">
              <span
                class="status-dot !h-2.5 !w-2.5"
                [ngClass]="{
                  'bg-slate-400': s === 'Draft',
                  'bg-amber-400': s === 'Testing',
                  'bg-emerald-400': s === 'Live',
                  'bg-rose-400': s === 'Retired'
                }"
              ></span>
              <span class="text-sm font-semibold text-zinc-200">{{ s }}</span>
            </div>
            <span class="font-mono text-lg font-bold text-white">{{ countByStage(s) }}</span>
          </div>
        }
      </div>

      <!-- Role Gate Callout -->
      @if (!auth.canApprove()) {
        <div
          @fadeInUp
          class="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
        >
          <lucide-icon [img]="Sparkles" class="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            You are signed in as <strong class="uppercase">Owner</strong>. Promoting an eligible agent
            from <strong>Testing &rarr; Live</strong> automatically routes a request to the Approval Queue.
          </span>
        </div>
      }

      <!-- Agent Pipeline Rows -->
      @if (loading()) {
        <div class="space-y-4">
          @for (i of [1, 2, 3]; track i) {
            <div class="glass-card h-44 animate-pulse"></div>
          }
        </div>
      } @else {
        <div [@staggerFadeInUp]="agents().length" class="space-y-4">
          @for (agent of agents(); track agent._id) {
            <div class="glass-card-hover p-5 sm:p-6">
              <!-- Top Info Row -->
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div class="flex flex-wrap items-center gap-2.5">
                    <h3 class="text-lg font-bold text-white">{{ agent.name }}</h3>
                    <span
                      class="rounded-full border px-2 py-0.5 text-[11px] font-semibold"
                      [ngClass]="{
                        'border-rose-500/30 bg-rose-500/10 text-rose-300': agent.riskTier === 'High',
                        'border-amber-500/30 bg-amber-500/10 text-amber-300': agent.riskTier === 'Medium',
                        'border-emerald-500/30 bg-emerald-500/10 text-emerald-300': agent.riskTier === 'Low'
                      }"
                    >
                      {{ agent.riskTier }}
                    </span>
                    @if (agent.isOrphan) {
                      <span
                        class="inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200"
                      >
                        <lucide-icon [img]="AlertTriangle" class="h-3 w-3" /> ORPHAN
                      </span>
                    }
                  </div>
                  <p class="mt-1 text-xs text-zinc-400">
                    {{ agent.department }} · Eval Score:
                    <span
                      class="font-mono font-semibold"
                      [ngClass]="agent.evaluationScore >= 80 ? 'text-emerald-300' : 'text-amber-300'"
                    >
                      {{ agent.evaluationScore }}/100
                    </span>
                    · API Key:
                    <span
                      class="font-mono"
                      [ngClass]="agent.mockApiKey === 'REVOKED' ? 'font-bold text-rose-300' : 'text-zinc-300'"
                    >
                      {{ agent.mockApiKey === 'REVOKED' ? 'REVOKED' : 'ACTIVE' }}
                    </span>
                  </p>
                </div>

                <!-- Action Controls -->
                <div class="flex flex-wrap items-center gap-2">
                  @if (agent.status === 'Draft') {
                    <button
                      type="button"
                      [disabled]="busyId() === agent._id"
                      (click)="transition(agent, 'Testing')"
                      class="btn-primary text-xs"
                    >
                      <span>Advance to Testing</span>
                      <lucide-icon [img]="ArrowRight" class="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      (click)="transition(agent, 'Live')"
                      title="Demonstrates strict state machine blocking Draft -> Live"
                      class="btn-secondary text-xs text-zinc-400 hover:border-rose-500/40 hover:text-rose-300"
                    >
                      <lucide-icon [img]="Lock" class="h-3.5 w-3.5" />
                      <span>Skip to Live (Blocked)</span>
                    </button>
                  } @else if (agent.status === 'Testing') {
                    <button
                      type="button"
                      [disabled]="busyId() === agent._id"
                      (click)="transition(agent, 'Live')"
                      class="btn-success text-xs"
                    >
                      <lucide-icon [img]="CheckCircle2" class="h-3.5 w-3.5" />
                      <span>{{ auth.canApprove() ? 'Promote to Live' : 'Request Live Promotion' }}</span>
                    </button>
                  } @else if (agent.status === 'Live') {
                    <button
                      type="button"
                      [disabled]="busyId() === agent._id"
                      (click)="transition(agent, 'Retired')"
                      class="btn-danger text-xs"
                    >
                      <lucide-icon [img]="PowerOff" class="h-3.5 w-3.5" />
                      <span>Retire &amp; Revoke Key</span>
                    </button>
                  } @else {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-mono text-xs font-semibold text-rose-300"
                    >
                      <lucide-icon [img]="PowerOff" class="h-3.5 w-3.5" />
                      DECOMMISSIONED
                    </span>
                  }
                </div>
              </div>

              <!-- 4-Stage Visual Stepper with Glowing Progress Beams -->
              <div class="mt-6 grid grid-cols-4 items-center gap-0">
                @for (stage of stageOrder; track stage; let i = $index) {
                  <div class="relative flex flex-col items-center">
                    <!-- Connecting Beam to Next Stage -->
                    @if (i < stageOrder.length - 1) {
                      <div
                        class="absolute left-1/2 top-4 h-1 w-full -translate-y-1/2 rounded-full"
                        [ngClass]="
                          stageIndex(agent.status) > i
                            ? 'beam-active shadow-[0_0_12px_rgba(34,211,238,0.5)]'
                            : 'bg-white/[0.08]'
                        "
                      ></div>
                    }

                    <!-- Step Node -->
                    <div
                      class="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all duration-300"
                      [ngClass]="nodeClasses(agent.status, i)"
                    >
                      @if (stageIndex(agent.status) > i) {
                        <lucide-icon [img]="CheckCircle2" class="h-4 w-4" />
                      } @else {
                        {{ i + 1 }}
                      }
                    </div>

                    <span
                      class="mt-2 text-xs font-semibold"
                      [ngClass]="
                        stageIndex(agent.status) === i
                          ? 'text-white'
                          : stageIndex(agent.status) > i
                            ? 'text-indigo-300'
                            : 'text-zinc-500'
                      "
                    >
                      {{ stage }}
                    </span>

                    @if (stage === 'Live' && agent.status === 'Testing' && agent.evaluationScore < 80) {
                      <span class="mt-0.5 font-mono text-[10px] text-amber-400">Needs &ge;80</span>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class PipelineComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly stageOrder: AgentStatus[] = ['Draft', 'Testing', 'Live', 'Retired'];
  readonly loading = signal(true);
  readonly agents = signal<Agent[]>([]);
  readonly busyId = signal<string | null>(null);

  readonly ArrowRight = ArrowRight;
  readonly PowerOff = PowerOff;
  readonly CheckCircle2 = CheckCircle2;
  readonly AlertTriangle = AlertTriangle;
  readonly Lock = Lock;
  readonly Sparkles = Sparkles;
  readonly RefreshCw = RefreshCw;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getAgents().subscribe({
      next: (res) => {
        this.agents.set(res.agents);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load lifecycle pipeline');
      },
    });
  }

  stageIndex(status: AgentStatus): number {
    return this.stageOrder.indexOf(status);
  }

  countByStage(stage: AgentStatus): number {
    return this.agents().filter((a) => a.status === stage).length;
  }

  nodeClasses(current: AgentStatus, idx: number): string {
    const activeIdx = this.stageIndex(current);
    if (idx < activeIdx) {
      return 'border-indigo-400 bg-indigo-500/30 text-indigo-200 shadow-[0_0_16px_rgba(99,102,241,0.5)]';
    }
    if (idx === activeIdx) {
      switch (current) {
        case 'Live':
          return 'border-emerald-400 bg-emerald-500/25 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.65)]';
        case 'Testing':
          return 'border-amber-400 bg-amber-500/25 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.65)]';
        case 'Retired':
          return 'border-rose-400 bg-rose-500/25 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.65)]';
        default:
          return 'border-slate-300 bg-slate-500/25 text-white shadow-[0_0_16px_rgba(148,163,184,0.45)]';
      }
    }
    return 'border-white/15 bg-[#0f0f15] text-zinc-600';
  }

  transition(agent: Agent, targetStage: AgentStatus): void {
    this.busyId.set(agent._id);
    this.api.changeAgentStage(agent._id, targetStage).subscribe({
      next: (res) => {
        this.busyId.set(null);
        if (res.status === 'PENDING_APPROVAL') {
          this.toast.warning('Escalated to Approval Queue', res.message);
          this.api.pendingApprovalsCount.update((c) => c + 1);
        } else {
          this.toast.success(`Stage Updated: ${targetStage}`, res.message);
        }
        this.load();
      },
      error: (err) => {
        this.busyId.set(null);
        this.toast.error(
          'Transition Blocked',
          err?.error?.message || 'Lifecycle policy prevented this stage transition.'
        );
      },
    });
  }
}
