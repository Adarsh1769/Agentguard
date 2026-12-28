import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Agent,
  AgentPermissions,
  AgentStatus,
  AnalyticsSummary,
  ApprovalRequest,
  AuditLog,
  Policy,
  RiskTier,
  SimulationResult,
} from '../models/types';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiBaseUrl;

  /** Shared live badge count for the sidebar Approval Queue indicator */
  readonly pendingApprovalsCount = signal<number>(0);

  constructor(private readonly http: HttpClient) {}

  // Analytics
  getAnalyticsSummary() {
    return this.http.get<AnalyticsSummary>(`${this.base}/analytics/summary`).pipe(
      tap((res) => this.pendingApprovalsCount.set(res.pendingApprovalsCount))
    );
  }

  // Agents
  getAgents(filters?: {
    search?: string;
    status?: string;
    riskTier?: string;
    orphan?: string;
  }) {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.riskTier) params = params.set('riskTier', filters.riskTier);
    if (filters?.orphan) params = params.set('orphan', filters.orphan);
    return this.http.get<{ agents: Agent[]; total: number }>(`${this.base}/agents`, { params });
  }

  createAgent(payload: {
    name: string;
    description: string;
    department: string;
    businessOwner?: string;
    riskTier: RiskTier;
    permissions: AgentPermissions;
    evaluationScore: number;
  }) {
    return this.http.post<{ agent: Agent }>(`${this.base}/agents`, payload);
  }

  updateAgent(
    id: string,
    payload: Partial<{
      name: string;
      description: string;
      department: string;
      businessOwner: string;
      riskTier: RiskTier;
      permissions: AgentPermissions;
      evaluationScore: number;
    }>
  ) {
    return this.http.patch<{ agent: Agent }>(`${this.base}/agents/${id}`, payload);
  }

  changeAgentStage(id: string, targetStage: AgentStatus, comment?: string) {
    return this.http.patch<{
      status: 'UPDATED' | 'PENDING_APPROVAL';
      message: string;
      agent: Agent;
      approvalRequest?: ApprovalRequest;
    }>(`${this.base}/agents/${id}/stage`, { targetStage, comment });
  }

  // Simulator
  runSimulation(payload: {
    agentId: string;
    actionDescription: string;
    actionType: 'read' | 'write' | 'external';
    amount?: number;
  }) {
    return this.http.post<SimulationResult>(`${this.base}/simulator/run`, payload).pipe(
      tap((res) => {
        if (res.decision === 'ESCALATED') {
          this.pendingApprovalsCount.update((c) => c + 1);
        }
      })
    );
  }

  // Approvals
  getApprovals(filters?: { status?: string; type?: string }) {
    let params = new HttpParams();
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.type) params = params.set('type', filters.type);
    return this.http
      .get<{ approvals: ApprovalRequest[]; pendingCount: number }>(`${this.base}/approvals`, {
        params,
      })
      .pipe(tap((res) => this.pendingApprovalsCount.set(res.pendingCount)));
  }

  decideApproval(id: string, decision: 'Approved' | 'Rejected', reviewComment: string) {
    return this.http
      .patch<{ approval: ApprovalRequest; agentPromoted: boolean; agentStatus: AgentStatus }>(
        `${this.base}/approvals/${id}/decision`,
        { decision, reviewComment }
      )
      .pipe(tap(() => this.pendingApprovalsCount.update((c) => Math.max(0, c - 1))));
  }

  // Policies
  getPolicy() {
    return this.http.get<{ policy: Policy }>(`${this.base}/policies`);
  }

  updatePolicy(
    payload: Partial<{
      name: string;
      description: string;
      maxAutoApproveAmount: number;
      allowExternalActions: boolean;
      requireApprovalForHighRisk: boolean;
    }>
  ) {
    return this.http.patch<{ policy: Policy }>(`${this.base}/policies`, payload);
  }

  // Audit Logs
  getAuditLogs(filters?: {
    search?: string;
    decision?: string;
    actionType?: string;
    page?: number;
    limit?: number;
  }) {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.decision) params = params.set('decision', filters.decision);
    if (filters?.actionType) params = params.set('actionType', filters.actionType);
    if (filters?.page) params = params.set('page', String(filters.page));
    if (filters?.limit) params = params.set('limit', String(filters.limit));
    return this.http.get<{
      logs: AuditLog[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`${this.base}/audit-logs`, { params });
  }
}
