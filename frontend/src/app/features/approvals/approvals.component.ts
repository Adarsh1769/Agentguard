import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Clock,
  Lock,
  AlertTriangle,
} from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ApprovalRequest } from '../../core/models/types';
import { fadeInUp, staggerFadeInUp } from '../../core/animations/motion';

@Component({
  selector: 'app-approvals',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  animations: [fadeInUp, staggerFadeInUp],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div @fadeInUp class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
            Human-in-the-Loop Gate
          </p>
          <h1 class="mt-1 text-3xl font-extrabold tracking-tight text-white">Approval Queue</h1>
          <p class="mt-1 text-sm text-zinc-400">
            Review escalated runtime actions and Live production promotions with AI-generated risk summaries.
          </p>
        </div>

        <!-- Tabs -->
        <div class="flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
          <button
            type="button"
            (click)="setTab('Pending')"
            class="rounded-lg px-4 py-1.5 text-xs font-semibold transition"
            [ngClass]="
              tab() === 'Pending'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                : 'text-zinc-400 hover:text-white'
            "
          >
            Pending ({{ api.pendingApprovalsCount() }})
          </button>
          <button
            type="button"
            (click)="setTab('All')"
            class="rounded-lg px-4 py-1.5 text-xs font-semibold transition"
            [ngClass]="
              tab() === 'All'
                ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40'
                : 'text-zinc-400 hover:text-white'
            "
          >
            All History
          </button>
        </div>
      </div>

      @if (!auth.canApprove()) {
        <div
          @fadeInUp
          class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-zinc-300"
        >
          <lucide-icon [img]="Lock" class="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            Read-only view: Only <strong class="text-white">Admin</strong> or
            <strong class="text-white">Approver</strong> roles can approve or reject queued requests.
          </span>
        </div>
      }

      @if (loading()) {
        <div class="space-y-4">
          @for (i of [1, 2]; track i) {
            <div class="glass-card h-52 animate-pulse"></div>
          }
        </div>
      } @else {
        <div [@staggerFadeInUp]="approvals().length" class="space-y-4">
          @for (req of approvals(); track req._id) {
            <div class="glass-card-hover p-6">
              <!-- Top Row -->
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      class="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                      [ngClass]="
                        req.type === 'LIFECYCLE_PROMOTION'
                          ? 'border-violet-400/35 bg-violet-500/15 text-violet-200'
                          : 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200'
                      "
                    >
                      {{ req.type === 'LIFECYCLE_PROMOTION' ? 'Lifecycle Promotion' : 'Runtime Action' }}
                    </span>

                    <span
                      class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                      [ngClass]="{
                        'border-amber-500/35 bg-amber-500/15 text-amber-200': req.status === 'Pending',
                        'border-emerald-500/35 bg-emerald-500/15 text-emerald-200': req.status === 'Approved',
                        'border-rose-500/35 bg-rose-500/15 text-rose-200': req.status === 'Rejected'
                      }"
                    >
                      <span
                        class="status-dot !h-2 !w-2"
                        [ngClass]="{
                          'bg-amber-400': req.status === 'Pending',
                          'bg-emerald-400': req.status === 'Approved',
                          'bg-rose-400': req.status === 'Rejected'
                        }"
                      ></span>
                      {{ req.status }}
                    </span>

                    @if (req.amount) {
                      <span
                        class="rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white"
                      >
                        {{ req.amount | currency: 'USD' : 'symbol' : '1.0-0' }}
                      </span>
                    }
                  </div>

                  <h3 class="text-lg font-bold text-white">
                    {{ req.agentId.name || 'Unknown Agent' }}
                    @if (req.agentId.isOrphan) {
                      <span
                        class="ml-2 inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 align-middle text-[10px] font-bold text-rose-300"
                      >
                        <lucide-icon [img]="AlertTriangle" class="h-3 w-3" /> ORPHAN
                      </span>
                    }
                  </h3>
                  <p class="text-sm text-zinc-300">{{ req.actionDescription }}</p>
                </div>

                <div class="text-left sm:text-right">
                  <p class="text-xs text-zinc-400">
                    Requested by <span class="font-medium text-zinc-200">{{ req.requestedBy.name }}</span>
                  </p>
                  <p class="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-zinc-500 sm:justify-end">
                    <lucide-icon [img]="Clock" class="h-3 w-3" />
                    {{ req.createdAt | date: 'MMM d, y · HH:mm' }}
                  </p>
                </div>
              </div>

              <!-- AI Risk Summary Box -->
              <div class="mt-4 rounded-xl border border-indigo-400/25 bg-indigo-500/[0.08] p-4">
                <div class="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                  <lucide-icon [img]="Sparkles" class="h-3.5 w-3.5" />
                  AI Risk Summary
                </div>
                <p class="mt-1.5 text-sm leading-relaxed text-zinc-200">{{ req.aiRiskSummary }}</p>
              </div>

              <!-- Pending Decision Controls -->
              @if (req.status === 'Pending' && auth.canApprove()) {
                <div class="mt-4 space-y-3 border-t border-white/10 pt-4">
                  <textarea
                    rows="2"
                    [(ngModel)]="comments[req._id]"
                    placeholder="Mandatory review comment explaining your approval or rejection..."
                    class="glass-input resize-none text-xs"
                  ></textarea>
                  <div class="flex flex-wrap items-center justify-end gap-2.5">
                    <button
                      type="button"
                      [disabled]="busyId() === req._id || !hasValidComment(req._id)"
                      (click)="decide(req, 'Rejected')"
                      class="btn-danger text-xs"
                    >
                      <lucide-icon [img]="XCircle" class="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      [disabled]="busyId() === req._id || !hasValidComment(req._id)"
                      (click)="decide(req, 'Approved')"
                      class="btn-success text-xs"
                    >
                      <lucide-icon [img]="CheckCircle2" class="h-4 w-4" />
                      <span>{{
                        req.type === 'LIFECYCLE_PROMOTION' ? 'Approve & Promote Live' : 'Approve Action'
                      }}</span>
                    </button>
                  </div>
                </div>
              } @else if (req.status !== 'Pending') {
                <div
                  class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-xs"
                >
                  <span class="text-zinc-400">
                    Reviewed by
                    <strong class="text-zinc-200">{{ req.reviewedBy?.name || 'Reviewer' }}</strong>:
                    "{{ req.reviewComment }}"
                  </span>
                  <span class="font-mono text-[11px] text-zinc-500">
                    {{ req.reviewedAt | date: 'MMM d, HH:mm' }}
                  </span>
                </div>
              }
            </div>
          } @empty {
            <div class="glass-card flex flex-col items-center justify-center py-16 text-center">
              <lucide-icon [img]="ClipboardCheck" class="h-10 w-10 text-emerald-500/60" />
              <p class="mt-3 text-sm font-semibold text-zinc-200">
                {{ tab() === 'Pending' ? 'All clear — zero pending approvals!' : 'No approval history yet.' }}
              </p>
              <p class="mt-1 text-xs text-zinc-500">
                High-risk or over-threshold actions from the Simulator will appear here automatically.
              </p>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ApprovalsComponent implements OnInit {
  readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly tab = signal<'Pending' | 'All'>('Pending');
  readonly loading = signal(true);
  readonly approvals = signal<ApprovalRequest[]>([]);
  readonly busyId = signal<string | null>(null);
  comments: Record<string, string> = {};

  readonly ClipboardCheck = ClipboardCheck;
  readonly CheckCircle2 = CheckCircle2;
  readonly XCircle = XCircle;
  readonly Sparkles = Sparkles;
  readonly Clock = Clock;
  readonly Lock = Lock;
  readonly AlertTriangle = AlertTriangle;

  ngOnInit(): void {
    this.load();
  }

  setTab(next: 'Pending' | 'All'): void {
    this.tab.set(next);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getApprovals(this.tab() === 'Pending' ? { status: 'Pending' } : {}).subscribe({
      next: (res) => {
        this.approvals.set(res.approvals);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load approval queue');
      },
    });
  }

  hasValidComment(id: string): boolean {
    return (this.comments[id] || '').trim().length >= 3;
  }

  decide(req: ApprovalRequest, decision: 'Approved' | 'Rejected'): void {
    const comment = (this.comments[req._id] || '').trim();
    if (comment.length < 3) {
      this.toast.warning('Comment required', 'Enter at least 3 characters explaining your decision.');
      return;
    }

    this.busyId.set(req._id);
    this.api.decideApproval(req._id, decision, comment).subscribe({
      next: (res) => {
        this.busyId.set(null);
        delete this.comments[req._id];
        if (decision === 'Approved' && res.agentPromoted) {
          this.toast.success(
            'Approved & Promoted to Live',
            `${req.agentId.name} now holds active production credentials.`
          );
        } else {
          this.toast.success(
            `Request ${decision}`,
            'Decision recorded permanently in the immutable audit ledger.'
          );
        }
        this.load();
      },
      error: (err) => {
        this.busyId.set(null);
        this.toast.error('Decision failed', err?.error?.message || 'Unable to process decision.');
      },
    });
  }
}
