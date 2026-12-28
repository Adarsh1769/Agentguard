import { Request, Response } from 'express';
import { FilterQuery } from 'mongoose';
import { AuditLog, type IAuditLog } from '../models';
import { getQueryString } from '../utils/lifecycle';

export async function getAuditLogs(req: Request, res: Response): Promise<void> {
  const search = getQueryString(req.query.search);
  const decision = getQueryString(req.query.decision);
  const actionType = getQueryString(req.query.actionType);
  const page = Math.max(1, Number.parseInt(getQueryString(req.query.page) || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(getQueryString(req.query.limit) || '20', 10) || 20));

  const filter: FilterQuery<IAuditLog> = {};

  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ agentName: regex }, { actorName: regex }, { details: regex }];
  }

  if (decision && ['ALLOWED', 'BLOCKED', 'ESCALATED', 'INFO'].includes(decision)) {
    filter.decision = decision;
  }

  if (
    actionType &&
    [
      'AGENT_CREATED',
      'STAGE_CHANGED',
      'ACTION_ALLOWED',
      'ACTION_BLOCKED',
      'ACTION_ESCALATED',
      'AGENT_RETIRED',
      'POLICY_UPDATED',
    ].includes(actionType)
  ) {
    filter.actionType = actionType;
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  res.json({
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}
