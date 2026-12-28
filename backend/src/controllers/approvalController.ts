import { Request, Response } from 'express';
import { FilterQuery } from 'mongoose';
import { Agent, ApprovalRequest, type IApprovalRequest } from '../models';
import { HttpError } from '../middleware/errorHandler';
import { recordAuditLog } from '../services/auditService';
import { generateMockApiKey } from '../utils/apiKey';
import { getParam, getQueryString } from '../utils/lifecycle';

export async function listApprovals(req: Request, res: Response): Promise<void> {
  const status = getQueryString(req.query.status);
  const type = getQueryString(req.query.type);

  const filter: FilterQuery<IApprovalRequest> = {};
  if (status && ['Pending', 'Approved', 'Rejected'].includes(status)) {
    filter.status = status;
  }
  if (type && ['LIFECYCLE_PROMOTION', 'RUNTIME_ACTION'].includes(type)) {
    filter.type = type;
  }

  const approvals = await ApprovalRequest.find(filter)
    .populate('agentId', 'name department riskTier permissions status evaluationScore isOrphan')
    .populate('requestedBy', 'name email role')
    .populate('reviewedBy', 'name email role')
    .sort({ createdAt: -1 })
    .lean();

  const pendingCount = await ApprovalRequest.countDocuments({ status: 'Pending' });

  res.json({ approvals, pendingCount });
}

export async function decideApproval(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new HttpError(401, 'Authentication required.');

  const id = getParam(req.params.id);
  const { decision, reviewComment } = req.body as {
    decision: 'Approved' | 'Rejected';
    reviewComment: string;
  };

  const approval = await ApprovalRequest.findById(id);
  if (!approval) {
    throw new HttpError(404, 'Approval request not found.');
  }

  if (approval.status !== 'Pending') {
    throw new HttpError(400, `This request has already been ${approval.status.toLowerCase()}.`);
  }

  const agent = await Agent.findById(approval.agentId);
  if (!agent) {
    throw new HttpError(404, 'Associated agent not found.');
  }

  approval.status = decision;
  approval.reviewedBy = req.user.id as unknown as typeof approval.reviewedBy;
  approval.reviewComment = reviewComment;
  approval.reviewedAt = new Date();
  await approval.save();

  let agentPromoted = false;

  if (decision === 'Approved' && approval.type === 'LIFECYCLE_PROMOTION') {
    if (agent.status === 'Testing' && agent.evaluationScore >= 80) {
      agent.status = 'Live';
      agent.mockApiKey = generateMockApiKey('ag_live');
      await agent.save();
      agentPromoted = true;

      await recordAuditLog({
        actorName: req.user.name,
        actorRole: req.user.role,
        actionType: 'STAGE_CHANGED',
        agentName: agent.name,
        details: `Lifecycle promotion approved (Testing -> Live). Comment: ${reviewComment}`,
        decision: 'ALLOWED',
      });
    } else {
      await recordAuditLog({
        actorName: req.user.name,
        actorRole: req.user.role,
        actionType: 'ACTION_ALLOWED',
        agentName: agent.name,
        details: `Promotion approval recorded, but agent state (${agent.status}, score ${agent.evaluationScore}) prevented automatic move. Comment: ${reviewComment}`,
        decision: 'INFO',
      });
    }
  } else if (decision === 'Approved') {
    await recordAuditLog({
      actorName: req.user.name,
      actorRole: req.user.role,
      actionType: 'ACTION_ALLOWED',
      agentName: agent.name,
      details: `Escalated runtime action APPROVED: "${approval.actionDescription}". Comment: ${reviewComment}`,
      decision: 'ALLOWED',
    });
  } else {
    await recordAuditLog({
      actorName: req.user.name,
      actorRole: req.user.role,
      actionType: 'ACTION_BLOCKED',
      agentName: agent.name,
      details: `${approval.type} request REJECTED: "${approval.actionDescription}". Comment: ${reviewComment}`,
      decision: 'BLOCKED',
    });
  }

  await approval.populate([
    { path: 'agentId', select: 'name department riskTier permissions status evaluationScore isOrphan' },
    { path: 'requestedBy', select: 'name email role' },
    { path: 'reviewedBy', select: 'name email role' },
  ]);

  res.json({
    approval,
    agentPromoted,
    agentStatus: agent.status,
  });
}
