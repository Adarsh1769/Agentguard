import { Request, Response } from 'express';
import { Agent, ApprovalRequest, Policy } from '../models';
import { HttpError } from '../middleware/errorHandler';
import { recordAuditLog } from '../services/auditService';
import { generateRiskSummary } from '../services/geminiService';

export async function runSimulation(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new HttpError(401, 'Authentication required.');

  const { agentId, actionDescription, actionType, amount } = req.body as {
    agentId: string;
    actionDescription: string;
    actionType: 'read' | 'write' | 'external';
    amount?: number;
  };

  const agent = await Agent.findById(agentId).lean();
  if (!agent) {
    throw new HttpError(404, 'Agent not found.');
  }

  let policy = await Policy.findOne().sort({ updatedAt: -1 });
  if (!policy) {
    policy = await Policy.create({});
  }

  // Deterministic Policy Evaluation (strict order)
  let decision: 'ALLOWED' | 'BLOCKED' | 'ESCALATED' = 'ALLOWED';
  let triggeredRule = 'All enterprise runtime guardrails passed.';
  let ruleCode = 'POLICY_PASS';

  if (agent.status === 'Retired' || agent.status !== 'Live') {
    decision = 'BLOCKED';
    ruleCode = 'AGENT_NOT_ACTIVE';
    triggeredRule =
      agent.status === 'Retired'
        ? 'Agent is Retired and its API key has been REVOKED.'
        : `Agent is currently in "${agent.status}" stage and is not Live.`;
  } else if (actionType === 'write' && agent.permissions === 'Read-Only') {
    decision = 'BLOCKED';
    ruleCode = 'MISSING_WRITE_PERMISSION';
    triggeredRule = `Agent "${agent.name}" holds Read-Only permissions and cannot perform write operations.`;
  } else if (actionType === 'external' && !policy.allowExternalActions) {
    decision = 'BLOCKED';
    ruleCode = 'EXTERNAL_ACTIONS_DISABLED';
    triggeredRule = `Global policy "${policy.name}" prohibits external outbound actions (allowExternalActions=false).`;
  } else if (typeof amount === 'number' && amount > policy.maxAutoApproveAmount) {
    decision = 'ESCALATED';
    ruleCode = 'AMOUNT_THRESHOLD_EXCEEDED';
    triggeredRule = `Transaction amount ($${amount.toLocaleString('en-US')}) exceeds max auto-approve limit ($${policy.maxAutoApproveAmount.toLocaleString('en-US')}).`;
  } else if (agent.riskTier === 'High' && policy.requireApprovalForHighRisk) {
    decision = 'ESCALATED';
    ruleCode = 'HIGH_RISK_TIER_APPROVAL';
    triggeredRule = `Agent is classified as High risk and policy requires human approval for High-risk runtime actions.`;
  }

  // Generate AI Compliance Summary via @google/genai (with deterministic fallback)
  const summaryResult = await generateRiskSummary({
    context: 'RUNTIME_ACTION',
    agentName: agent.name,
    department: agent.department,
    riskTier: agent.riskTier,
    permissions: agent.permissions,
    status: agent.status,
    evaluationScore: agent.evaluationScore,
    isOrphan: agent.isOrphan,
    actionDescription,
    actionType,
    amount,
    decision,
    triggeredRule,
    policy: {
      name: policy.name,
      maxAutoApproveAmount: policy.maxAutoApproveAmount,
      allowExternalActions: policy.allowExternalActions,
      requireApprovalForHighRisk: policy.requireApprovalForHighRisk,
    },
  });

  // Automatically create a Pending ApprovalRequest when escalated
  let approvalRequest = null;
  if (decision === 'ESCALATED') {
    approvalRequest = await ApprovalRequest.create({
      agentId: agent._id,
      type: 'RUNTIME_ACTION',
      actionDescription: `[${actionType.toUpperCase()}] ${actionDescription}`,
      amount,
      aiRiskSummary: summaryResult.summary,
      status: 'Pending',
      requestedBy: req.user.id,
    });
  }

  const auditActionMap = {
    ALLOWED: 'ACTION_ALLOWED',
    BLOCKED: 'ACTION_BLOCKED',
    ESCALATED: 'ACTION_ESCALATED',
  } as const;

  const auditLog = await recordAuditLog({
    actorName: req.user.name,
    actorRole: req.user.role,
    actionType: auditActionMap[decision],
    agentName: agent.name,
    details: `Simulated ${actionType.toUpperCase()} action${
      amount !== undefined ? ` ($${amount.toLocaleString('en-US')})` : ''
    }: "${actionDescription}" — ${triggeredRule}`,
    decision,
  });

  res.status(200).json({
    decision,
    ruleCode,
    triggeredRule,
    aiRiskSummary: summaryResult.summary,
    aiSource: summaryResult.source,
    aiModel: summaryResult.model,
    evaluatedAt: new Date().toISOString(),
    agent: {
      _id: String(agent._id),
      name: agent.name,
      department: agent.department,
      status: agent.status,
      riskTier: agent.riskTier,
      permissions: agent.permissions,
      isOrphan: agent.isOrphan,
    },
    policySnapshot: {
      name: policy.name,
      maxAutoApproveAmount: policy.maxAutoApproveAmount,
      allowExternalActions: policy.allowExternalActions,
      requireApprovalForHighRisk: policy.requireApprovalForHighRisk,
    },
    approvalRequest,
    auditLogId: String(auditLog._id),
  });
}
