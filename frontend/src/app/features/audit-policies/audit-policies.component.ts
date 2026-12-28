import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideAngularModule,
  ScrollText,
  SlidersHorizontal,
  Search,
  Lock,
  Save,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { AuditLog, Policy } from '../../core/models/types';
import { fadeInUp } from '../../core/animations/motion';

@Component({
  selector: 'app-audit-policies',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule],
  animations: [fadeInUp],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div @fadeInUp class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
            Compliance &amp; Guardrails
          </p>
          <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Audit Trail &amp; Policies
          </h1>
          <p class="mt-1 text-sm text-zinc-400">
            Append-only governance ledger and global runtime policy parameters.
          </p>
        </div>

        <!-- Tabs -->
        <div class="flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
          <button
            type="button"
            (click)="activeTab.set('audit')"
            class="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition"
            [ngClass]="
              activeTab() === 'audit'
                ? 'bg-indigo-500/25 text-white ring-1 ring-indigo-400/40'
                : 'text-zinc-400 hover:text-white'
            "
          >
            <lucide-icon [img]="ScrollText" class="h-3.5 w-3.5" />
            <span>Audit Ledger</span>
          </button>
          <button
            type="button"
            (click)="activeTab.set('policy')"
            class="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition"
            [ngClass]="
              activeTab() === 'policy'
                ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/40'
                : 'text-zinc-400 hover:text-white'
            "
          >
            <lucide-icon [img]="SlidersHorizontal" class="h-3.5 w-3.5" />
            <span>Global Policy</span>
          </button>
        </div>
      </div>

      <!-- TAB 1: IMMUTABLE AUDIT LOG -->
      @if (activeTab() === 'audit') {
        <div @fadeInUp class="space-y-4">
          <!-- Filters -->
          <div class="glass-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
            <div class="relative flex-1">
              <lucide-icon
                [img]="Search"
                [size]="16"
                class="pointer-events-none absolute left-3.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center text-zinc-500"
              />
              <input
                type="text"
                [(ngModel)]="search"
                (ngModelChange)="page.set(1); loadLogs()"
                placeholder="Search actor, agent, or event details..."
                class="glass-input !pl-11"
              />
            </div>

            <select
              [(ngModel)]="decisionFilter"
              (ngModelChange)="page.set(1); loadLogs()"
              class="glass-select lg:w-44"
            >
              <option value="">All Decisions</option>
              <option value="ALLOWED">ALLOWED</option>
              <option value="BLOCKED">BLOCKED</option>
              <option value="ESCALATED">ESCALATED</option>
              <option value="INFO">INFO</option>
            </select>

            <select
              [(ngModel)]="actionFilter"
              (ngModelChange)="page.set(1); loadLogs()"
              class="glass-select lg:w-52"
            >
              <option value="">All Event Types</option>
              <option value="AGENT_CREATED">AGENT_CREATED</option>
              <option value="STAGE_CHANGED">STAGE_CHANGED</option>
              <option value="ACTION_ALLOWED">ACTION_ALLOWED</option>
              <option value="ACTION_BLOCKED">ACTION_BLOCKED</option>
              <option value="ACTION_ESCALATED">ACTION_ESCALATED</option>
              <option value="AGENT_RETIRED">AGENT_RETIRED</option>
              <option value="POLICY_UPDATED">POLICY_UPDATED</option>
            </select>
          </div>

          <!-- Table -->
          <div class="glass-card overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full min-w-[780px] text-left">
                <thead>
                  <tr
                    class="border-b border-white/10 bg-white/[0.025] font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400"
                  >
                    <th class="px-5 py-3.5">Timestamp</th>
                    <th class="px-5 py-3.5">Actor</th>
                    <th class="px-5 py-3.5">Agent</th>
                    <th class="px-5 py-3.5">Event</th>
                    <th class="px-5 py-3.5">Details</th>
                    <th class="px-5 py-3.5 text-right">Decision</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-white/[0.06] text-xs">
                  @for (log of logs(); track log._id) {
                    <tr class="transition hover:bg-white/[0.025]">
                      <td class="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-zinc-400">
                        {{ log.timestamp | date: 'MMM d, HH:mm:ss' }}
                      </td>
                      <td class="whitespace-nowrap px-5 py-3.5">
                        <p class="font-semibold text-zinc-200">{{ log.actorName }}</p>
                        <p class="font-mono text-[10px] uppercase text-zinc-500">{{ log.actorRole }}</p>
                      </td>
                      <td class="whitespace-nowrap px-5 py-3.5 font-semibold text-white">
                        {{ log.agentName }}
                      </td>
                      <td class="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-zinc-300">
                        {{ log.actionType }}
                      </td>
                      <td class="max-w-md px-5 py-3.5 leading-relaxed text-zinc-400">
                        {{ log.details }}
                      </td>
                      <td class="whitespace-nowrap px-5 py-3.5 text-right">
                        <span
                          class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold"
                          [ngClass]="{
                            'border-emerald-500/35 bg-emerald-500/15 text-emerald-300':
                              log.decision === 'ALLOWED',
                            'border-rose-500/35 bg-rose-500/15 text-rose-300':
                              log.decision === 'BLOCKED',
                            'border-amber-500/35 bg-amber-500/15 text-amber-300':
                              log.decision === 'ESCALATED',
                            'border-indigo-500/35 bg-indigo-500/15 text-indigo-300':
                              log.decision === 'INFO'
                          }"
                        >
                          <span
                            class="h-1.5 w-1.5 rounded-full"
                            [ngClass]="{
                              'bg-emerald-400': log.decision === 'ALLOWED',
                              'bg-rose-400': log.decision === 'BLOCKED',
                              'bg-amber-400': log.decision === 'ESCALATED',
                              'bg-indigo-400': log.decision === 'INFO'
                            }"
                          ></span>
                          {{ log.decision }}
                        </span>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="px-5 py-12 text-center text-sm text-zinc-500">
                        No audit entries match your query.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Pagination Footer -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 text-xs text-zinc-400"
            >
              <span class="font-mono">
                Page {{ page() }} of {{ totalPages() }} · {{ totalLogs() }} immutable records
              </span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  [disabled]="page() <= 1"
                  (click)="goPage(page() - 1)"
                  class="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <lucide-icon [img]="ChevronLeft" class="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  [disabled]="page() >= totalPages()"
                  (click)="goPage(page() + 1)"
                  class="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  Next <lucide-icon [img]="ChevronRight" class="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- TAB 2: GLOBAL POLICY CONFIGURATION -->
      @if (activeTab() === 'policy') {
        <div @fadeInUp class="grid gap-6 lg:grid-cols-3">
          <div class="glass-card p-6 lg:col-span-2">
            <div class="mb-5 flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <lucide-icon [img]="ShieldCheck" class="h-5 w-5 text-cyan-400" />
                <h2 class="text-base font-bold text-white">Enterprise Guardrail Policy</h2>
              </div>
              @if (!auth.isAdmin()) {
                <span
                  class="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-300"
                >
                  <lucide-icon [img]="Lock" class="h-3 w-3" /> ADMIN ONLY
                </span>
              }
            </div>

            <form [formGroup]="policyForm" (ngSubmit)="savePolicy()" class="space-y-5">
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Policy Name</label>
                <input
                  type="text"
                  formControlName="name"
                  [readonly]="!auth.isAdmin()"
                  class="glass-input"
                />
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">Description</label>
                <textarea
                  rows="3"
                  formControlName="description"
                  [readonly]="!auth.isAdmin()"
                  class="glass-input resize-none"
                ></textarea>
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-semibold text-zinc-300">
                  Max Auto-Approve Amount (USD)
                </label>
                <div class="relative max-w-xs">
                  <span
                    class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-zinc-500"
                    >$</span
                  >
                  <input
                    type="number"
                    min="0"
                    formControlName="maxAutoApproveAmount"
                    [readonly]="!auth.isAdmin()"
                    class="glass-input pl-8 font-mono"
                  />
                </div>
                <p class="mt-1.5 text-xs text-zinc-500">
                  Runtime actions exceeding this value automatically escalate to the Approval Queue.
                </p>
              </div>

              <!-- Toggle Switches -->
              <div class="space-y-3 border-t border-white/10 pt-4">
                <label
                  class="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"
                >
                  <div>
                    <p class="text-sm font-semibold text-white">Allow External Actions</p>
                    <p class="text-xs text-zinc-400">
                      When disabled, outbound external API/webhook calls are strictly blocked.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    formControlName="allowExternalActions"
                    class="h-5 w-5 accent-indigo-500"
                  />
                </label>

                <label
                  class="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"
                >
                  <div>
                    <p class="text-sm font-semibold text-white">
                      Require Approval for High-Risk Agents
                    </p>
                    <p class="text-xs text-zinc-400">
                      Routes all runtime actions by High-risk agents to human-in-the-loop review.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    formControlName="requireApprovalForHighRisk"
                    class="h-5 w-5 accent-indigo-500"
                  />
                </label>
              </div>

              @if (auth.isAdmin()) {
                <div class="flex justify-end pt-2">
                  <button
                    type="submit"
                    [disabled]="savingPolicy() || policyForm.invalid"
                    class="btn-primary"
                  >
                    <lucide-icon [img]="Save" class="h-4 w-4" />
                    <span>{{ savingPolicy() ? 'Saving...' : 'Update Policy' }}</span>
                  </button>
                </div>
              }
            </form>
          </div>

          <!-- Side Metadata Card -->
          <div class="glass-card h-fit space-y-4 p-6">
            <h3 class="text-sm font-bold text-white">Policy Enforcement Notes</h3>
            <ul class="space-y-3 text-xs leading-relaxed text-zinc-400">
              <li class="flex gap-2">
                <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"></span>
                <span>Changes apply immediately to all subsequent Action Simulator runs.</span>
              </li>
              <li class="flex gap-2">
                <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400"></span>
                <span>Every policy update is immutably logged with actor identity and field diffs.</span>
              </li>
              <li class="flex gap-2">
                <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"></span>
                <span>RBAC enforces Admin-only modification on <code class="font-mono text-zinc-200">PATCH /api/policies</code>.</span>
              </li>
            </ul>
            @if (policy(); as p) {
              <div class="border-t border-white/10 pt-3 font-mono text-[11px] text-zinc-500">
                <p>Last updated: {{ p.updatedAt | date: 'MMM d, y HH:mm' }}</p>
                @if (p.updatedBy) {
                  <p class="mt-1">By: {{ p.updatedBy.name }}</p>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class AuditPoliciesComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal<'audit' | 'policy'>('audit');
  readonly logs = signal<AuditLog[]>([]);
  readonly page = signal(1);
  readonly totalPages = signal(1);
  readonly totalLogs = signal(0);
  readonly policy = signal<Policy | null>(null);
  readonly savingPolicy = signal(false);

  search = '';
  decisionFilter = '';
  actionFilter = '';

  readonly ScrollText = ScrollText;
  readonly SlidersHorizontal = SlidersHorizontal;
  readonly Search = Search;
  readonly Lock = Lock;
  readonly Save = Save;
  readonly ChevronLeft = ChevronLeft;
  readonly ChevronRight = ChevronRight;
  readonly ShieldCheck = ShieldCheck;

  readonly policyForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    maxAutoApproveAmount: [50000, [Validators.required, Validators.min(0)]],
    allowExternalActions: [false],
    requireApprovalForHighRisk: [true],
  });

  ngOnInit(): void {
    this.loadLogs();
    this.loadPolicy();
    if (!this.auth.isAdmin()) {
      this.policyForm.controls.allowExternalActions.disable();
      this.policyForm.controls.requireApprovalForHighRisk.disable();
    }
  }

  loadLogs(): void {
    this.api
      .getAuditLogs({
        search: this.search.trim() || undefined,
        decision: this.decisionFilter || undefined,
        actionType: this.actionFilter || undefined,
        page: this.page(),
        limit: 12,
      })
      .subscribe({
        next: (res) => {
          this.logs.set(res.logs);
          this.totalPages.set(res.pagination.totalPages);
          this.totalLogs.set(res.pagination.total);
        },
        error: () => this.toast.error('Failed to load audit logs'),
      });
  }

  goPage(next: number): void {
    this.page.set(next);
    this.loadLogs();
  }

  loadPolicy(): void {
    this.api.getPolicy().subscribe({
      next: ({ policy }) => {
        this.policy.set(policy);
        this.policyForm.patchValue({
          name: policy.name,
          description: policy.description,
          maxAutoApproveAmount: policy.maxAutoApproveAmount,
          allowExternalActions: policy.allowExternalActions,
          requireApprovalForHighRisk: policy.requireApprovalForHighRisk,
        });
      },
      error: () => this.toast.error('Failed to load governance policy'),
    });
  }

  savePolicy(): void {
    if (!this.auth.isAdmin() || this.policyForm.invalid) return;
    this.savingPolicy.set(true);
    this.api.updatePolicy(this.policyForm.getRawValue()).subscribe({
      next: ({ policy }) => {
        this.policy.set(policy);
        this.savingPolicy.set(false);
        this.toast.success('Policy Updated', 'Change logged in immutable audit ledger.');
        this.loadLogs();
      },
      error: (err) => {
        this.savingPolicy.set(false);
        this.toast.error('Policy update failed', err?.error?.message || 'Admin access required.');
      },
    });
  }
}
