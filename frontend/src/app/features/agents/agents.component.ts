import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideAngularModule,
  Plus,
  Search,
  AlertTriangle,
  KeyRound,
  Copy,
  Eye,
  EyeOff,
  X,
  Bot,
  Pencil,
  ShieldAlert,
} from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { Agent, AgentPermissions, RiskTier } from '../../core/models/types';
import { fadeInUp, modalBackdrop, modalSpring, staggerFadeInUp } from '../../core/animations/motion';

@Component({
  selector: 'app-agents',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule],
  animations: [fadeInUp, staggerFadeInUp, modalBackdrop, modalSpring],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div @fadeInUp class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Registry &amp; Identity
          </p>
          <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-white">Agent Directory</h1>
          <p class="mt-1 text-sm text-zinc-400">
            Inventory, ownership accountability, API key state, and evaluation readiness.
          </p>
        </div>

        <button type="button" (click)="openCreate()" class="btn-primary">
          <lucide-icon [img]="Plus" class="h-4 w-4" />
          <span>Register Agent</span>
        </button>
      </div>

      <!-- Filter Toolbar -->
      <div @fadeInUp class="glass-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div class="relative flex-1">
          <lucide-icon
            [img]="Search"
            [size]="16"
            class="pointer-events-none absolute left-3.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center text-zinc-500"
          />
          <input
            type="text"
            [(ngModel)]="search"
            (ngModelChange)="load()"
            placeholder="Search by agent name, department, or business owner..."
            class="glass-input !pl-11"
          />
        </div>

        <div class="grid grid-cols-2 gap-3 sm:flex sm:items-center">
          <select [(ngModel)]="statusFilter" (ngModelChange)="load()" class="glass-select sm:w-40">
            <option value="">All Stages</option>
            <option value="Draft">Draft</option>
            <option value="Testing">Testing</option>
            <option value="Live">Live</option>
            <option value="Retired">Retired</option>
          </select>

          <select [(ngModel)]="riskFilter" (ngModelChange)="load()" class="glass-select sm:w-36">
            <option value="">All Risks</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
          </select>

          <button
            type="button"
            (click)="toggleOrphanOnly()"
            class="col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition sm:col-span-1"
            [ngClass]="
              orphanOnly()
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-200 shadow-glow-rose'
                : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
            "
          >
            <lucide-icon [img]="AlertTriangle" class="h-4 w-4" />
            <span>Orphans</span>
          </button>
        </div>
      </div>

      <!-- Agent Cards Grid -->
      @if (loading()) {
        <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          @for (i of [1, 2, 3]; track i) {
            <div class="glass-card h-64 animate-pulse"></div>
          }
        </div>
      } @else {
        <div [@staggerFadeInUp]="agents().length" class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          @for (agent of agents(); track agent._id) {
            <div class="glass-card-hover flex flex-col justify-between p-5">
              <div>
                <!-- Card Top Row -->
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div
                      class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-indigo-500/20 to-cyan-500/15 text-indigo-300"
                    >
                      <lucide-icon [img]="Bot" class="h-5 w-5" />
                    </div>
                    <div class="min-w-0">
                      <h3 class="truncate text-base font-bold text-white">{{ agent.name }}</h3>
                      <p class="text-xs text-zinc-400">{{ agent.department }}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    (click)="openEdit(agent)"
                    title="Edit agent"
                    class="rounded-lg border border-transparent p-1.5 text-zinc-400 transition hover:border-white/10 hover:bg-white/[0.06] hover:text-white"
                  >
                    <lucide-icon [img]="Pencil" class="h-3.5 w-3.5" />
                  </button>
                </div>

                <!-- Description -->
                <p class="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                  {{ agent.description }}
                </p>

                <!-- Badges Row -->
                <div class="mt-4 flex flex-wrap items-center gap-2">
                  <!-- Status Badge -->
                  <span
                    class="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                    [ngClass]="{
                      'border-emerald-500/30 bg-emerald-500/10 text-emerald-300': agent.status === 'Live',
                      'border-amber-500/30 bg-amber-500/10 text-amber-300': agent.status === 'Testing',
                      'border-rose-500/30 bg-rose-500/10 text-rose-300': agent.status === 'Retired',
                      'border-slate-500/30 bg-slate-500/15 text-slate-300': agent.status === 'Draft'
                    }"
                  >
                    <span
                      class="status-dot !h-2 !w-2"
                      [ngClass]="{
                        'bg-emerald-400': agent.status === 'Live',
                        'bg-amber-400': agent.status === 'Testing',
                        'bg-rose-400': agent.status === 'Retired',
                        'bg-slate-400': agent.status === 'Draft'
                      }"
                    ></span>
                    {{ agent.status }}
                  </span>

                  <!-- Risk Tier -->
                  <span
                    class="rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                    [ngClass]="{
                      'border-rose-500/30 bg-rose-500/10 text-rose-300': agent.riskTier === 'High',
                      'border-amber-500/30 bg-amber-500/10 text-amber-300': agent.riskTier === 'Medium',
                      'border-emerald-500/30 bg-emerald-500/10 text-emerald-300': agent.riskTier === 'Low'
                    }"
                  >
                    {{ agent.riskTier }} Risk
                  </span>

                  <!-- Permissions -->
                  <span
                    class="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] font-medium text-zinc-300"
                  >
                    {{ agent.permissions }}
                  </span>

                  <!-- Orphan Warning Badge -->
                  @if (agent.isOrphan) {
                    <span
                      class="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-200 shadow-[0_0_16px_-4px_rgba(244,63,94,0.65)]"
                    >
                      <lucide-icon [img]="ShieldAlert" class="h-3 w-3" />
                      ORPHAN
                    </span>
                  }
                </div>
              </div>

              <!-- Metadata Footer -->
              <div class="mt-5 space-y-3 border-t border-white/[0.08] pt-4">
                <!-- Eval Score Bar -->
                <div>
                  <div class="mb-1 flex items-center justify-between text-[11px]">
                    <span class="text-zinc-400">Evaluation Score</span>
                    <span
                      class="font-mono font-semibold"
                      [ngClass]="
                        agent.evaluationScore >= 80
                          ? 'text-emerald-300'
                          : agent.evaluationScore >= 60
                            ? 'text-amber-300'
                            : 'text-rose-300'
                      "
                    >
                      {{ agent.evaluationScore }}/100
                    </span>
                  </div>
                  <div class="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      class="h-full rounded-full transition-all duration-500"
                      [ngClass]="
                        agent.evaluationScore >= 80
                          ? 'bg-emerald-400'
                          : agent.evaluationScore >= 60
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                      "
                      [style.width.%]="agent.evaluationScore"
                    ></div>
                  </div>
                </div>

                <!-- Business Owner -->
                <div class="flex items-center justify-between text-xs">
                  <span class="text-zinc-500">Business Owner</span>
                  @if (agent.isOrphan) {
                    <span class="font-medium text-rose-300">Unassigned</span>
                  } @else {
                    <span class="font-medium text-zinc-200">{{ agent.businessOwner }}</span>
                  }
                </div>

                <!-- Masked API Key -->
                <div
                  class="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-black/30 px-3 py-2"
                >
                  <div class="flex min-w-0 items-center gap-2">
                    <lucide-icon
                      [img]="KeyRound"
                      class="h-3.5 w-3.5 shrink-0"
                      [ngClass]="agent.mockApiKey === 'REVOKED' ? 'text-rose-400' : 'text-indigo-400'"
                    />
                    <span
                      class="truncate font-mono text-[11px]"
                      [ngClass]="
                        agent.mockApiKey === 'REVOKED' ? 'font-semibold text-rose-300' : 'text-zinc-300'
                      "
                    >
                      {{ displayKey(agent) }}
                    </span>
                  </div>

                  @if (agent.mockApiKey !== 'REVOKED') {
                    <div class="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        (click)="toggleReveal(agent._id)"
                        class="rounded-md p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <lucide-icon
                          [img]="revealedKeys().has(agent._id) ? EyeOff : Eye"
                          class="h-3.5 w-3.5"
                        />
                      </button>
                      <button
                        type="button"
                        (click)="copyKey(agent.mockApiKey)"
                        class="rounded-md p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <lucide-icon [img]="Copy" class="h-3.5 w-3.5" />
                      </button>
                    </div>
                  }
                </div>
              </div>
            </div>
          } @empty {
            <div class="glass-card col-span-full flex flex-col items-center justify-center py-16 text-center">
              <lucide-icon [img]="Bot" class="h-10 w-10 text-zinc-600" />
              <p class="mt-3 text-sm font-semibold text-zinc-300">No agents match your filters</p>
              <p class="mt-1 text-xs text-zinc-500">Try clearing filters or register a new AI agent.</p>
            </div>
          }
        </div>
      }
    </div>

    <!-- Register / Edit Agent Modal -->
    @if (modalOpen()) {
      <div
        @modalBackdrop
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        (click)="closeModal()"
      >
        <div
          @modalSpring
          class="glass-card w-full max-w-xl bg-[#101016]/95 p-6 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="mb-5 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-bold text-white">
                {{ editingAgent() ? 'Edit Agent Metadata' : 'Register New AI Agent' }}
              </h2>
              <p class="text-xs text-zinc-400">
                {{
                  editingAgent()
                    ? 'Update accountability, permissions, or latest evaluation score.'
                    : 'New agents enter the Draft stage with an auto-generated sandbox API key.'
                }}
              </p>
            </div>
            <button
              type="button"
              (click)="closeModal()"
              class="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <lucide-icon [img]="X" class="h-4 w-4" />
            </button>
          </div>

          <form [formGroup]="agentForm" (ngSubmit)="saveAgent()" class="space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Agent Name *</label>
                <input
                  type="text"
                  formControlName="name"
                  placeholder="e.g. Claims Payout Assistant"
                  class="glass-input"
                />
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Department *</label>
                <input
                  type="text"
                  formControlName="department"
                  placeholder="e.g. Finance, Security, HR"
                  class="glass-input"
                />
              </div>
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Description *</label>
              <textarea
                rows="3"
                formControlName="description"
                placeholder="Describe autonomous capabilities and systems accessed..."
                class="glass-input resize-none"
              ></textarea>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Business Owner
                  <span class="font-normal text-zinc-500">(blank = Orphan flag)</span>
                </label>
                <input
                  type="text"
                  formControlName="businessOwner"
                  placeholder="Leave empty to flag orphan"
                  class="glass-input"
                />
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Evaluation Score (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  formControlName="evaluationScore"
                  class="glass-input font-mono"
                />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Risk Tier</label>
                <select formControlName="riskTier" class="glass-select">
                  <option value="Low">Low Risk</option>
                  <option value="Medium">Medium Risk</option>
                  <option value="High">High Risk</option>
                </select>
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Permissions</label>
                <select formControlName="permissions" class="glass-select">
                  <option value="Read-Only">Read-Only</option>
                  <option value="Read-Write">Read-Write</option>
                </select>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
              <button type="button" (click)="closeModal()" class="btn-secondary">Cancel</button>
              <button type="submit" [disabled]="saving() || agentForm.invalid" class="btn-primary">
                @if (saving()) {
                  <span>Saving...</span>
                } @else {
                  <span>{{ editingAgent() ? 'Save Changes' : 'Register Agent' }}</span>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class AgentsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly agents = signal<Agent[]>([]);
  readonly orphanOnly = signal(false);
  readonly modalOpen = signal(false);
  readonly editingAgent = signal<Agent | null>(null);
  readonly revealedKeys = signal<Set<string>>(new Set());

  search = '';
  statusFilter = '';
  riskFilter = '';

  readonly Plus = Plus;
  readonly Search = Search;
  readonly AlertTriangle = AlertTriangle;
  readonly KeyRound = KeyRound;
  readonly Copy = Copy;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;
  readonly X = X;
  readonly Bot = Bot;
  readonly Pencil = Pencil;
  readonly ShieldAlert = ShieldAlert;

  readonly agentForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    department: ['', [Validators.required, Validators.minLength(2)]],
    businessOwner: [''],
    riskTier: ['Medium' as RiskTier, Validators.required],
    permissions: ['Read-Only' as AgentPermissions, Validators.required],
    evaluationScore: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api
      .getAgents({
        search: this.search.trim() || undefined,
        status: this.statusFilter || undefined,
        riskTier: this.riskFilter || undefined,
        orphan: this.orphanOnly() ? 'true' : undefined,
      })
      .subscribe({
        next: (res) => {
          this.agents.set(res.agents);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.toast.error('Failed to load agents');
        },
      });
  }

  toggleOrphanOnly(): void {
    this.orphanOnly.update((v) => !v);
    this.load();
  }

  displayKey(agent: Agent): string {
    if (agent.mockApiKey === 'REVOKED') return 'REVOKED';
    if (this.revealedKeys().has(agent._id)) return agent.mockApiKey;
    return `${agent.mockApiKey.slice(0, 8)}••••••••${agent.mockApiKey.slice(-4)}`;
  }

  toggleReveal(id: string): void {
    this.revealedKeys.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  copyKey(key: string): void {
    navigator.clipboard?.writeText(key).then(
      () => this.toast.success('API key copied to clipboard'),
      () => this.toast.error('Clipboard permission denied')
    );
  }

  openCreate(): void {
    this.editingAgent.set(null);
    this.agentForm.reset({
      name: '',
      description: '',
      department: '',
      businessOwner: '',
      riskTier: 'Medium',
      permissions: 'Read-Only',
      evaluationScore: 70,
    });
    this.modalOpen.set(true);
  }

  openEdit(agent: Agent): void {
    this.editingAgent.set(agent);
    this.agentForm.reset({
      name: agent.name,
      description: agent.description,
      department: agent.department,
      businessOwner: agent.businessOwner || '',
      riskTier: agent.riskTier,
      permissions: agent.permissions,
      evaluationScore: agent.evaluationScore,
    });
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  saveAgent(): void {
    if (this.agentForm.invalid) return;
    this.saving.set(true);
    const val = this.agentForm.getRawValue();
    const editing = this.editingAgent();

    const req$ = editing
      ? this.api.updateAgent(editing._id, val)
      : this.api.createAgent(val);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(
          editing ? 'Agent updated' : 'Agent registered',
          editing ? 'Changes saved to MongoDB.' : 'Created in Draft stage with sandbox key.'
        );
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error('Save failed', err?.error?.message || 'Unable to save agent.');
      },
    });
  }
}
