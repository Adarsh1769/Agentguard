export type UserRole = 'admin' | 'approver' | 'owner';
export type AgentStatus = 'Draft' | 'Testing' | 'Live' | 'Retired';
export type RiskTier = 'Low' | 'Medium' | 'High';
export type AgentPermissions = 'Read-Only' | 'Read-Write';
export type ApprovalType = 'LIFECYCLE_PROMOTION' | 'RUNTIME_ACTION';
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';
export type AuditDecision = 'ALLOWED' | 'BLOCKED' | 'ESCALATED' | 'INFO';
export type AuditActionType =
  | 'AGENT_CREATED'
  | 'STAGE_CHANGED'
  | 'ACTION_ALLOWED'
  | 'ACTION_BLOCKED'
  | 'ACTION_ESCALATED'
  | 'AGENT_RETIRED'
  | 'POLICY_UPDATED';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface Agent {
  _id: string;
  name: string;
  description: string;
  department: string;
  businessOwner: string;
  isOrphan: boolean;
  technicalOwner?: User | string;
  riskTier: RiskTier;
  permissions: AgentPermissions;
  status: AgentStatus;
  mockApiKey: string;
  evaluationScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface Policy {
  _id: string;
  name: string;
  description: string;
  maxAutoApproveAmount: number;
  allowExternalActions: boolean;
  requireApprovalForHighRisk: boolean;
  updatedBy?: User;
  updatedAt: string;
}

export interface ApprovalRequest {
  _id: string;
  agentId: Agent;
  type: ApprovalType;
  actionDescription: string;
  amount?: number;
  aiRiskSummary: string;
  status: ApprovalStatus;
  requestedBy: User;
  reviewedBy?: User;
  reviewComment?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  actionType: AuditActionType;
  agentName: string;
  details: string;
  decision: AuditDecision;
}

export interface AnalyticsSummary {
  totalAgents: number;
  agentsByStage: Record<AgentStatus, number>;
  agentsByRisk: Record<RiskTier, number>;
  orphanCount: number;
  blockedActionsCount: number;
  pendingApprovalsCount: number;
  decisionBreakdown: Record<AuditDecision, number>;
  recentActivity: AuditLog[];
}

export interface SimulationResult {
  decision: 'ALLOWED' | 'BLOCKED' | 'ESCALATED';
  ruleCode: string;
  triggeredRule: string;
  aiRiskSummary: string;
  aiSource: 'gemini' | 'fallback';
  aiModel: string;
  evaluatedAt: string;
  agent: Pick<Agent, '_id' | 'name' | 'department' | 'status' | 'riskTier' | 'permissions' | 'isOrphan'>;
  policySnapshot: Pick<
    Policy,
    'name' | 'maxAutoApproveAmount' | 'allowExternalActions' | 'requireApprovalForHighRisk'
  >;
  approvalRequest: ApprovalRequest | null;
  auditLogId: string;
}
