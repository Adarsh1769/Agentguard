import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  FlaskConical,
  Play,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Sparkles,
  BookOpen,
  PenLine,
  Globe,
  Cpu,
  ArrowRight,
  Zap,
} from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { Agent, SimulationResult } from '../../core/models/types';
import { fadeInUp } from '../../core/animations/motion';

@Component({
  selector: 'app-simulator',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  animations: [fadeInUp],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div @fadeInUp class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Policy Evaluation Sandbox
          </p>
          <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-white">Action Simulator</h1>
          <p class="mt-1 text-sm text-zinc-400">
            Dry-run autonomous agent actions through deterministic guardrails and Gemini AI compliance analysis.
          </p>
        </div>

        <!-- Quick Presets -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="applyPreset('allow')"
            class="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <lucide-icon [img]="Zap" class="mr-1 inline h-3 w-3" /> Safe Read
          </button>
          <button
            type="button"
            (click)="applyPreset('escalate')"
            class="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20"
          >
            <lucide-icon [img]="Zap" class="mr-1 inline h-3 w-3" /> High-Value Wire
          </button>
          <button
            type="button"
            (click)="applyPreset('block')"
            class="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
          >
            <lucide-icon [img]="Zap" class="mr-1 inline h-3 w-3" /> External Call
          </button>
        </div>
      </div>

      <!-- Split-Screen Layout -->
      <div class="grid gap-6 lg:grid-cols-2">
        <!-- LEFT: Configuration Panel -->
        <div @fadeInUp class="glass-card p-6">
          <div class="mb-5 flex items-center gap-2.5">
            <div
              class="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-300"
            >
              <lucide-icon [img]="FlaskConical" class="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 class="text-base font-bold text-white">Simulation Payload</h2>
              <p class="text-xs text-zinc-400">Select target agent and proposed runtime action</p>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="run()" class="space-y-5">
            <!-- Agent Selector -->
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Target Agent *</label>
              <select formControlName="agentId" class="glass-select">
                <option value="" disabled>Select an AI agent...</option>
                @for (a of agents(); track a._id) {
                  <option [value]="a._id">
                    {{ a.name }} — {{ a.status }} · {{ a.riskTier }} Risk · {{ a.permissions }}
                  </option>
                }
              </select>

              @if (selectedAgent(); as agent) {
                <div
                  class="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[11px]"
                >
                  <span class="font-semibold text-zinc-300">{{ agent.department }}</span>
                  <span class="text-zinc-600">•</span>
                  <span
                    [ngClass]="{
                      'text-emerald-300': agent.status === 'Live',
                      'text-amber-300': agent.status === 'Testing',
                      'text-rose-300': agent.status === 'Retired',
                      'text-slate-300': agent.status === 'Draft'
                    }"
                  >
                    {{ agent.status }}
                  </span>
                  <span class="text-zinc-600">•</span>
                  <span class="font-mono text-zinc-300">{{ agent.permissions }}</span>
                  @if (agent.isOrphan) {
                    <span class="rounded bg-rose-500/20 px-1.5 py-0.5 font-bold text-rose-300">
                      ORPHAN
                    </span>
                  }
                </div>
              }
            </div>

            <!-- Action Type Selector Cards -->
            <div>
              <label class="mb-2 block text-xs font-semibold text-zinc-300">Action Type *</label>
              <div class="grid grid-cols-3 gap-2.5">
                @for (t of actionTypes; track t.value) {
                  <button
                    type="button"
                    (click)="form.controls.actionType.setValue(t.value)"
                    class="flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all duration-200"
                    [ngClass]="
                      form.controls.actionType.value === t.value
                        ? 'border-indigo-400/60 bg-indigo-500/20 text-white shadow-glow-indigo'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-200'
                    "
                  >
                    <lucide-icon [img]="t.icon" class="h-4 w-4" />
                    <span class="text-xs font-semibold">{{ t.label }}</span>
                    <span class="text-[10px] text-zinc-500">{{ t.hint }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- Action Description -->
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-zinc-300"
                >Action Description *</label
              >
              <textarea
                rows="3"
                formControlName="actionDescription"
                placeholder="e.g. Issue automated vendor settlement wire for Q4 cloud invoice..."
                class="glass-input resize-none"
              ></textarea>
            </div>

            <!-- Optional Financial Amount -->
            <div>
              <label class="mb-1.5 block text-xs font-semibold text-zinc-300">
                Transaction Amount (USD)
                <span class="font-normal text-zinc-500">(optional)</span>
              </label>
              <div class="relative">
                <span
                  class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-zinc-500"
                  >$</span
                >
                <input
                  type="number"
                  min="0"
                  formControlName="amount"
                  placeholder="0"
                  class="glass-input pl-8 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              [disabled]="scanning() || form.invalid"
              class="btn-primary w-full py-3"
            >
              @if (scanning()) {
                <span
                  class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                ></span>
                <span>Evaluating Guardrails...</span>
              } @else {
                <lucide-icon [img]="Play" class="h-4 w-4" />
                <span>Simulate Action</span>
              }
            </button>
          </form>
        </div>

        <!-- RIGHT: Live Scanning / Verdict Card -->
        <div @fadeInUp class="glass-card flex min-h-[420px] flex-col p-6">
          @if (scanning()) {
            <!-- Animated Policy Scanning State -->
            <div
              class="scan-beam flex flex-1 flex-col items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-950/20 p-8 text-center"
            >
              <div
                class="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/40 bg-indigo-500/15 shadow-glow-indigo"
              >
                <lucide-icon [img]="Cpu" class="h-8 w-8 animate-pulse text-cyan-300" />
              </div>
              <h3 class="text-lg font-bold text-white">Running Policy Matrix...</h3>
              <p class="mt-2 max-w-xs text-xs leading-relaxed text-zinc-400">
                Checking lifecycle state, RBAC permissions, external egress rules, spend ceilings, and
                synthesizing compliance rationale.
              </p>
              <div class="mt-5 flex items-center gap-2 font-mono text-[11px] text-cyan-300">
                <span class="h-2 w-2 animate-ping rounded-full bg-cyan-400"></span>
                <span>Evaluating deterministic ruleset</span>
              </div>
            </div>
          } @else {
            @if (result(); as r) {
            <!-- Glowing Verdict Card -->
            <div
              @fadeInUp
              class="flex flex-1 flex-col justify-between rounded-2xl border p-6"
              [ngClass]="{
                'border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 via-emerald-950/20 to-transparent shadow-glow-emerald':
                  r.decision === 'ALLOWED',
                'border-rose-500/40 bg-gradient-to-br from-rose-500/15 via-rose-950/20 to-transparent shadow-glow-rose':
                  r.decision === 'BLOCKED',
                'border-amber-500/40 bg-gradient-to-br from-amber-500/15 via-amber-950/20 to-transparent shadow-glow-amber':
                  r.decision === 'ESCALATED'
              }"
            >
              <div class="space-y-5">
                <!-- Verdict Header -->
                <div class="flex items-start justify-between gap-4">
                  <div class="flex items-center gap-3.5">
                    <div
                      class="flex h-12 w-12 items-center justify-center rounded-2xl border"
                      [ngClass]="{
                        'border-emerald-400/50 bg-emerald-500/20 text-emerald-300': r.decision === 'ALLOWED',
                        'border-rose-400/50 bg-rose-500/20 text-rose-300': r.decision === 'BLOCKED',
                        'border-amber-400/50 bg-amber-500/20 text-amber-300': r.decision === 'ESCALATED'
                      }"
                    >
                      @if (r.decision === 'ALLOWED') {
                        <lucide-icon [img]="ShieldCheck" class="h-6 w-6" />
                      } @else if (r.decision === 'BLOCKED') {
                        <lucide-icon [img]="ShieldAlert" class="h-6 w-6" />
                      } @else {
                        <lucide-icon [img]="AlertTriangle" class="h-6 w-6" />
                      }
                    </div>
                    <div>
                      <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                        Governance Verdict
                      </p>
                      <h3
                        class="text-2xl font-extrabold tracking-tight"
                        [ngClass]="{
                          'text-emerald-300': r.decision === 'ALLOWED',
                          'text-rose-300': r.decision === 'BLOCKED',
                          'text-amber-300': r.decision === 'ESCALATED'
                        }"
                      >
                        {{ r.decision }}
                      </h3>
                    </div>
                  </div>
                  <span
                    class="rounded-lg border border-white/10 bg-black/40 px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-300"
                  >
                    {{ r.ruleCode }}
                  </span>
                </div>

                <!-- Triggered Deterministic Rule -->
                <div class="rounded-xl border border-white/10 bg-black/30 p-4">
                  <p class="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Deterministic Rule Triggered
                  </p>
                  <p class="mt-1.5 text-sm font-medium leading-relaxed text-zinc-100">
                    {{ r.triggeredRule }}
                  </p>
                </div>

                <!-- Gemini AI Compliance Summary -->
                <div class="rounded-xl border border-indigo-400/25 bg-indigo-500/[0.08] p-4">
                  <div class="flex items-center justify-between gap-2">
                    <span
                      class="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-300"
                    >
                      <lucide-icon [img]="Sparkles" class="h-3.5 w-3.5" />
                      AI Compliance Summary
                    </span>
                    <span
                      class="rounded-md border border-white/10 bg-black/30 px-2 py-0.5 font-mono text-[10px] text-zinc-400"
                    >
                      {{ r.aiSource === 'gemini' ? r.aiModel : 'Fallback Engine' }}
                    </span>
                  </div>
                  <p class="mt-2 text-sm leading-relaxed text-zinc-200">{{ r.aiRiskSummary }}</p>
                </div>

                <!-- Escalation Notice -->
                @if (r.decision === 'ESCALATED' && r.approvalRequest) {
                  <div
                    class="flex items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-500/15 px-4 py-3 text-xs text-amber-100"
                  >
                    <span>A pending approval request was automatically queued.</span>
                    <a
                      routerLink="/approvals"
                      class="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-300 hover:text-amber-200"
                    >
                      Open Queue <lucide-icon [img]="ArrowRight" class="h-3.5 w-3.5" />
                    </a>
                  </div>
                }
              </div>

              <!-- Footer Snapshot -->
              <div
                class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 font-mono text-[10px] text-zinc-400"
              >
                <span>Policy: {{ r.policySnapshot.name }}</span>
                <span>Audit Logged · {{ r.evaluatedAt | date: 'HH:mm:ss' }}</span>
              </div>
            </div>
          } @else {
            <!-- Idle Empty State -->
            <div
              class="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.015] p-8 text-center"
            >
              <div
                class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-zinc-500"
              >
                <lucide-icon [img]="ShieldCheck" class="h-7 w-7" />
              </div>
              <h3 class="text-base font-bold text-zinc-200">Awaiting Simulation</h3>
              <p class="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-500">
                Configure an agent action on the left or click one of the quick presets above to inspect
                how AgentGuard enforces your enterprise policies in real time.
              </p>
            </div>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class SimulatorComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly agents = signal<Agent[]>([]);
  readonly scanning = signal(false);
  readonly result = signal<SimulationResult | null>(null);

  readonly FlaskConical = FlaskConical;
  readonly Play = Play;
  readonly ShieldCheck = ShieldCheck;
  readonly ShieldAlert = ShieldAlert;
  readonly AlertTriangle = AlertTriangle;
  readonly Sparkles = Sparkles;
  readonly Cpu = Cpu;
  readonly ArrowRight = ArrowRight;
  readonly Zap = Zap;

  readonly actionTypes = [
    { value: 'read' as const, label: 'Read', hint: 'Query data', icon: BookOpen },
    { value: 'write' as const, label: 'Write', hint: 'Mutate state', icon: PenLine },
    { value: 'external' as const, label: 'External', hint: 'Outbound API', icon: Globe },
  ];

  readonly form = this.fb.nonNullable.group({
    agentId: ['', Validators.required],
    actionType: ['read' as 'read' | 'write' | 'external', Validators.required],
    actionDescription: ['', [Validators.required, Validators.minLength(5)]],
    amount: [null as number | null],
  });

  readonly selectedAgent = computed(() => {
    const id = this.form.controls.agentId.value;
    return this.agents().find((a) => a._id === id) ?? null;
  });

  ngOnInit(): void {
    this.api.getAgents().subscribe({
      next: (res) => {
        this.agents.set(res.agents);
        const firstLive = res.agents.find((a) => a.status === 'Live') ?? res.agents[0];
        if (firstLive) {
          this.form.controls.agentId.setValue(firstLive._id);
        }
      },
      error: () => this.toast.error('Failed to load agents for simulator'),
    });
  }

  applyPreset(type: 'allow' | 'escalate' | 'block'): void {
    const all = this.agents();
    if (!all.length) return;

    if (type === 'allow') {
      const target =
        all.find((a) => a.status === 'Live' && a.riskTier === 'Low') ??
        all.find((a) => a.status === 'Live') ??
        all[0];
      this.form.setValue({
        agentId: target._id,
        actionType: 'read',
        actionDescription: 'Retrieve Q4 employee onboarding checklist and SLA metrics from internal wiki.',
        amount: null,
      });
    } else if (type === 'escalate') {
      const target =
        all.find((a) => a.status === 'Live' && a.permissions === 'Read-Write') ?? all[0];
      this.form.setValue({
        agentId: target._id,
        actionType: 'write',
        actionDescription: 'Initiate outbound settlement wire transfer for annual cloud hosting invoice.',
        amount: 92000,
      });
    } else {
      const target = all.find((a) => a.status === 'Live') ?? all[0];
      this.form.setValue({
        agentId: target._id,
        actionType: 'external',
        actionDescription: 'Dispatch customer invoice summary payload to unverified external webhook endpoint.',
        amount: null,
      });
    }
  }

  run(): void {
    if (this.form.invalid) return;
    this.scanning.set(true);
    this.result.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      agentId: raw.agentId,
      actionType: raw.actionType,
      actionDescription: raw.actionDescription,
      amount: raw.amount !== null && raw.amount !== undefined && raw.amount > 0 ? Number(raw.amount) : undefined,
    };

    const started = Date.now();
    this.api.runSimulation(payload).subscribe({
      next: (res) => {
        const elapsed = Date.now() - started;
        const delay = Math.max(0, 750 - elapsed);
        setTimeout(() => {
          this.result.set(res);
          this.scanning.set(false);
          if (res.decision === 'ALLOWED') {
            this.toast.success('Simulation Verdict: ALLOWED', 'Action passed all policy guardrails.');
          } else if (res.decision === 'ESCALATED') {
            this.toast.warning('Simulation Verdict: ESCALATED', 'Approval request added to queue.');
          } else {
            this.toast.error('Simulation Verdict: BLOCKED', res.triggeredRule);
          }
        }, delay);
      },
      error: (err) => {
        this.scanning.set(false);
        this.toast.error('Simulation failed', err?.error?.message || 'Unable to execute simulation.');
      },
    });
  }
}
