import { Request, Response } from 'express';
import { Policy } from '../models';
import { HttpError } from '../middleware/errorHandler';
import { recordAuditLog } from '../services/auditService';

export async function getPolicies(_req: Request, res: Response): Promise<void> {
  let policy = await Policy.findOne().populate('updatedBy', 'name email role').sort({ updatedAt: -1 });
  if (!policy) {
    policy = await Policy.create({});
  }
  res.json({ policy });
}

export async function updatePolicy(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new HttpError(401, 'Authentication required.');

  const updates = req.body as Partial<{
    name: string;
    description: string;
    maxAutoApproveAmount: number;
    allowExternalActions: boolean;
    requireApprovalForHighRisk: boolean;
  }>;

  let policy = await Policy.findOne().sort({ updatedAt: -1 });
  if (!policy) {
    policy = new Policy({});
  }

  const changes: string[] = [];
  if (updates.name !== undefined && updates.name !== policy.name) {
    changes.push(`name="${updates.name}"`);
    policy.name = updates.name;
  }
  if (updates.description !== undefined && updates.description !== policy.description) {
    changes.push('description updated');
    policy.description = updates.description;
  }
  if (
    updates.maxAutoApproveAmount !== undefined &&
    updates.maxAutoApproveAmount !== policy.maxAutoApproveAmount
  ) {
    changes.push(
      `maxAutoApproveAmount: $${policy.maxAutoApproveAmount.toLocaleString('en-US')} -> $${updates.maxAutoApproveAmount.toLocaleString('en-US')}`
    );
    policy.maxAutoApproveAmount = updates.maxAutoApproveAmount;
  }
  if (
    updates.allowExternalActions !== undefined &&
    updates.allowExternalActions !== policy.allowExternalActions
  ) {
    changes.push(`allowExternalActions: ${policy.allowExternalActions} -> ${updates.allowExternalActions}`);
    policy.allowExternalActions = updates.allowExternalActions;
  }
  if (
    updates.requireApprovalForHighRisk !== undefined &&
    updates.requireApprovalForHighRisk !== policy.requireApprovalForHighRisk
  ) {
    changes.push(
      `requireApprovalForHighRisk: ${policy.requireApprovalForHighRisk} -> ${updates.requireApprovalForHighRisk}`
    );
    policy.requireApprovalForHighRisk = updates.requireApprovalForHighRisk;
  }

  policy.updatedBy = req.user.id as unknown as typeof policy.updatedBy;
  await policy.save();
  await policy.populate('updatedBy', 'name email role');

  await recordAuditLog({
    actorName: req.user.name,
    actorRole: req.user.role,
    actionType: 'POLICY_UPDATED',
    agentName: 'GLOBAL_POLICY',
    details:
      changes.length > 0
        ? `Updated policy "${policy.name}": ${changes.join(', ')}.`
        : `Saved policy "${policy.name}" with no parameter changes.`,
    decision: 'INFO',
  });

  res.json({ policy });
}
