"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAnalyticsSummary = getAnalyticsSummary;
const models_1 = require("../models");
async function getAnalyticsSummary(_req, res) {
    const [agentStats, riskStats, decisionStats, pendingApprovalsAgg, recentActivity] = await Promise.all([
        models_1.Agent.aggregate([
            {
                $facet: {
                    total: [{ $count: 'count' }],
                    byStage: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
                    orphans: [{ $match: { isOrphan: true } }, { $count: 'count' }],
                },
            },
        ]),
        models_1.Agent.aggregate([{ $group: { _id: '$riskTier', count: { $sum: 1 } } }]),
        models_1.AuditLog.aggregate([
            {
                $facet: {
                    blocked: [{ $match: { actionType: 'ACTION_BLOCKED' } }, { $count: 'count' }],
                    byDecision: [{ $group: { _id: '$decision', count: { $sum: 1 } } }],
                },
            },
        ]),
        models_1.ApprovalRequest.aggregate([{ $match: { status: 'Pending' } }, { $count: 'count' }]),
        models_1.AuditLog.find().sort({ timestamp: -1 }).limit(8).lean(),
    ]);
    const stageCounts = {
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
    const riskCounts = {
        Low: 0,
        Medium: 0,
        High: 0,
    };
    for (const row of riskStats ?? []) {
        if (row._id && row._id in riskCounts) {
            riskCounts[row._id] = row.count;
        }
    }
    const decisionCounts = {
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
//# sourceMappingURL=analyticsController.js.map