import { Request, Response } from 'express';
import { Agent, ApprovalRequest, AuditLog } from '../models';

export async function getAnalyticsSummary(_req: Request, res: Response): Promise<void> {
  const [agentStats, riskStats, decisionStats, pendingApprovalsAgg, recentActivity] = await Promise.all([
    Agent.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStage: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          orphans: [{ $match: { isOrphan: true } }, { $count: 'count' }],
        },
      },
    ]),
    Agent.aggregate([{ $group: { _id: '$riskTier', count: { $sum: 1 } } }]),
    AuditLog.aggregate([
      {
        $facet: {
          blocked: [{ $match: { actionType: 'ACTION_BLOCKED' } }, { $count: 'count' }],
          byDecision: [{ $group: { _id: '$decision', count: { $sum: 1 } } }],
        },
      },
    ]),
    ApprovalRequest.aggregate([{ $match: { status: 'Pending' } }, { $count: 'count' }]),
    AuditLog.find().sort({ timestamp: -1 }).limit(8).lean(),
  ]);

  const stageCounts: Record<string, number> = {
    Draft: 0,
    Testing: 0,
    Live: 0,
    Retired: 0,
  };
  for (const row of agentStats[0]?.byStage ?? []) {
    if (row._id && row._id in stageCounts) {
      stageCounts[row._id] = row.count;
    }
  }

  const riskCounts: Record<string, number> = {
    Low: 0,
    Medium: 0,
    High: 0,
  };
  for (const row of riskStats ?? []) {
    if (row._id && row._id in riskCounts) {
      riskCounts[row._id] = row.count;
    }
  }

  const decisionCounts: Record<string, number> = {
    ALLOWED: 0,
    BLOCKED: 0,
    ESCALATED: 0,
    INFO: 0,
  };
  for (const row of decisionStats[0]?.byDecision ?? []) {
    if (row._id && row._id in decisionCounts) {
      decisionCounts[row._id] = row.count;
    }
  }

  res.json({
    totalAgents: agentStats[0]?.total[0]?.count ?? 0,
    agentsByStage: stageCounts,
    agentsByRisk: riskCounts,
    orphanCount: agentStats[0]?.orphans[0]?.count ?? 0,
    blockedActionsCount: decisionStats[0]?.blocked[0]?.count ?? 0,
    pendingApprovalsCount: pendingApprovalsAgg[0]?.count ?? 0,
    decisionBreakdown: decisionCounts,
    recentActivity,
  });
}
