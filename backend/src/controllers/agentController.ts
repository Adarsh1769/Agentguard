import { Request, Response } from 'express';
import { FilterQuery } from 'mongoose';
import { Agent, ApprovalRequest, Policy, type IAgent } from '../models';
import { HttpError } from '../middleware/errorHandler';
import { recordAuditLog } from '../services/auditService';
import { generateRiskSummary } from '../services/geminiService';
import { generateMockApiKey } from '../utils/apiKey';
import {
  getParam,
  getQueryString,
  isValidTransition,
  type AgentStatus,
} from '../utils/lifecycle';

async function getActivePolicy() {
  const existing = await Policy.findOne().sort({ updatedAt: -1 });
  if (existing) return existing;
  return Policy.create({});
}

export async function listAgents(req: Request, res: Response): Promise<void> {
  const search = getQueryString(req.query.search);
  const status = getQueryString(req.query.status);
  const riskTier = getQueryString(req.query.riskTier);
  const orphan = getQueryString(req.query.orphan);

  const filter: FilterQuery<IAgent> = {};

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { department: regex }, { businessOwner: regex }];
  }

  if (status && ['Draft', 'Testing', 'Live', 'Retired'].includes(status)) {
    filter.status = status;
  }

  if (riskTier && ['Low', 'Medium', 'High'].includes(riskTier)) {
    filter.riskTier = riskTier;
  }

  if (orphan === 'true') {
    filter.isOrphan = true;
  } else if (orphan === 'false') {
    filter.isOrphan = false;
  }

  const agents = await Agent.find(filter)
    .populate('technicalOwner', 'name email role')
    .sort({ updatedAt: -1 })
    .lean();

  res.json({ agents, total: agents.length });
}

export async function getAgentById(req: Request, res: Response): Promise<void> {
  const id = getParam(req.params.id);
  const agent = await Agent.findById(id).populate('technicalOwner', 'name email role').lean();
  if (!agent) {
    throw new HttpError(404, 'Agent not found.');
  }
  res.json({ agent });
}

export async function createAgent(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new HttpError(401, 'Authentication required.');

  const { name, description, department, businessOwner, technicalOwner, riskTier, permissions, evaluationScore } =
    req.body as {
      name: string;
      description: string;
      department: string;
      businessOwner?: string;
      technicalOwner?: string;
      riskTier: 'Low' | 'Medium' | 'High';
      permissions: 'Read-Only' | 'Read-Write';
      evaluationScore?: number;
    };

  const trimmedOwner = (businessOwner ?? '').trim();
  const agent = await Agent.create({
    name,
    description,
    department,
    businessOwner: trimmedOwner,
    isOrphan: trimmedOwner.length === 0,
    technicalOwner: technicalOwner || req.user.id,
    riskTier,
    permissions,
    status: 'Draft',
    mockApiKey: generateMockApiKey('ag_draft'),
    evaluationScore: evaluationScore ?? 0,
  });

  await agent.populate('technicalOwner', 'name email role');

  await recordAuditLog({
    actorName: req.user.name,
    actorRole: req.user.role,
    actionType: 'AGENT_CREATED',
    agentName: agent.name,
    details: `Registered in ${agent.department} (${agent.riskTier} risk, ${agent.permissions})${
      agent.isOrphan ? ' — flagged as ORPHAN (missing business owner).' : '.'
    }`,
    decision: 'INFO',
  });

  res.status(201).json({ agent });
}

export async function updateAgent(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new HttpError(401, 'Authentication required.');

  const id = getParam(req.params.id);
  const agent = await Agent.findById(id);
  if (!agent) {
    throw new HttpError(404, 'Agent not found.');
  }

  const updates = req.body as Partial<{
    name: string;
    description: string;
    department: string;
    businessOwner: string;
    riskTier: 'Low' | 'Medium' | 'High';
    permissions: 'Read-Only' | 'Read-Write';
    evaluationScore: number;
  }>;

  if (updates.name !== undefined) agent.name = updates.name;
  if (updates.description !== undefined) agent.description = updates.description;
  if (updates.department !== undefined) agent.department = updates.department;
  if (updates.businessOwner !== undefined) {
    const trimmed = updates.businessOwner.trim();
    agent.businessOwner = trimmed;
    agent.isOrphan = trimmed.length === 0;
  }
  if (updates.riskTier !== undefined) agent.riskTier = updates.riskTier;
  if (updates.permissions !== undefined) agent.permissions = updates.permissions;
  if (updates.evaluationScore !== undefined) agent.evaluationScore = updates.evaluationScore;

  await agent.save();
  await agent.populate('technicalOwner', 'name email role');

  res.json({ agent });
}

export async function changeAgentStage(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new HttpError(401, 'Authentication required.');

  const id = getParam(req.params.id);
  const { targetStage, comment } = req.body as { targetStage: AgentStatus; comment?: string };

  const agent = await Agent.findById(id).populate('technicalOwner', 'name email role');
  if (!agent) {
    throw new HttpError(404, 'Agent not found.');
  }

  const currentStage = agent.status;

  if (currentStage === targetStage) {
    throw new HttpError(400, `Agent is already in "${currentStage}" stage.`);
  }

  if (currentStage === 'Draft' && targetStage === 'Live') {
    throw new HttpError(
      400,
      'Invalid lifecycle transition: agents cannot jump directly from Draft to Live. Promote to Testing first.'
    );
  }

  if (!isValidTransition(currentStage, targetStage)) {
    throw new HttpError(
      400,
      `Invalid lifecycle transition from "${currentStage}" to "${targetStage}". Strict path is Draft -> Testing -> Live -> Retired.`
    );
  }

  // Gate: Testing -> Live requires evaluationScore >= 80
  if (currentStage === 'Testing' && targetStage === 'Live') {
    if (agent.evaluationScore < 80) {
      await recordAuditLog({
        actorName: req.user.name,
        actorRole: req.user.role,
        actionType: 'ACTION_BLOCKED',
        agentName: agent.name,
        details: `Promotion Testing -> Live blocked: evaluation score ${agent.evaluationScore}/100 is below required threshold of 80.`,
        decision: 'BLOCKED',
      });
      throw new HttpError(
        400,
        `Cannot promote to Live: evaluationScore (${agent.evaluationScore}/100) must be at least 80.`
      );
    }

    // If user is owner, create Pending ApprovalRequest instead of immediate promotion
    if (req.user.role === 'owner') {
      const existingPending = await ApprovalRequest.findOne({
        agentId: agent._id,
        type: 'LIFECYCLE_PROMOTION',
        status: 'Pending',
      }).lean();

      if (existingPending) {
        throw new HttpError(
          409,
          'A pending lifecycle promotion approval request already exists for this agent.'
        );
      }

      const policy = await getActivePolicy();
      const summaryResult = await generateRiskSummary({
        context: 'LIFECYCLE_PROMOTION',
        agentName: agent.name,
        department: agent.department,
        riskTier: agent.riskTier,
        permissions: agent.permissions,
        status: agent.status,
        evaluationScore: agent.evaluationScore,
        isOrphan: agent.isOrphan,
        actionDescription:
          comment || `Request to promote agent "${agent.name}" from Testing to Live production.`,
        decision: 'ESCALATED',
        triggeredRule:
          'Owner role cannot self-promote an agent to Live; Admin or Approver sign-off is required',
        policy: {
          name: policy.name,
          maxAutoApproveAmount: policy.maxAutoApproveAmount,
          allowExternalActions: policy.allowExternalActions,
          requireApprovalForHighRisk: policy.requireApprovalForHighRisk,
        },
      });

      const approvalRequest = await ApprovalRequest.create({
        agentId: agent._id,
        type: 'LIFECYCLE_PROMOTION',
        actionDescription:
          comment || `Promote "${agent.name}" from Testing to Live (Eval Score: ${agent.evaluationScore}/100)`,
        aiRiskSummary: summaryResult.summary,
        status: 'Pending',
        requestedBy: req.user.id,
      });

      await approvalRequest.populate([
        { path: 'agentId', select: 'name department riskTier status evaluationScore isOrphan' },
        { path: 'requestedBy', select: 'name email role' },
      ]);

      await recordAuditLog({
        actorName: req.user.name,
        actorRole: req.user.role,
        actionType: 'ACTION_ESCALATED',
        agentName: agent.name,
        details: `Promotion Testing -> Live escalated to Approval Queue (owner role cannot self-promote).`,
        decision: 'ESCALATED',
      });

      res.status(202).json({
        status: 'PENDING_APPROVAL',
        message: 'Promotion request submitted to the Approval Queue for Admin/Approver review.',
        agent,
        approvalRequest,
        aiSummarySource: summaryResult.source,
      });
      return;
    }
  }

  // Apply transition
  agent.status = targetStage;
  if (targetStage === 'Testing' && agent.mockApiKey.startsWith('ag_draft_')) {
    agent.mockApiKey = generateMockApiKey('ag_test');
  } else if (targetStage === 'Live') {
    agent.mockApiKey = generateMockApiKey('ag_live');
  } else if (targetStage === 'Retired') {
    agent.mockApiKey = 'REVOKED';
  }

  await agent.save();

  await recordAuditLog({
    actorName: req.user.name,
    actorRole: req.user.role,
    actionType: targetStage === 'Retired' ? 'AGENT_RETIRED' : 'STAGE_CHANGED',
    agentName: agent.name,
    details:
      targetStage === 'Retired'
        ? `Agent retired from ${currentStage}. API key automatically set to REVOKED.${comment ? ` Reason: ${comment}` : ''}`
        : `Transitioned ${currentStage} -> ${targetStage}${comment ? `. Note: ${comment}` : '.'}`,
    decision: targetStage === 'Retired' ? 'BLOCKED' : 'ALLOWED',
  });

  res.json({
    status: 'UPDATED',
    message: `Agent moved from ${currentStage} to ${targetStage}.`,
    agent,
  });
}
