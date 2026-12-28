"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAuditLogs = getAuditLogs;
const models_1 = require("../models");
const lifecycle_1 = require("../utils/lifecycle");
async function getAuditLogs(req, res) {
    const search = (0, lifecycle_1.getQueryString)(req.query.search);
    const decision = (0, lifecycle_1.getQueryString)(req.query.decision);
    const actionType = (0, lifecycle_1.getQueryString)(req.query.actionType);
    const page = Math.max(1, Number.parseInt((0, lifecycle_1.getQueryString)(req.query.page) || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt((0, lifecycle_1.getQueryString)(req.query.limit) || '20', 10) || 20));
    const filter = {};
    if (search) {
        const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ agentName: regex }, { actorName: regex }, { details: regex }];
    }
    if (decision && ['ALLOWED', 'BLOCKED', 'ESCALATED', 'INFO'].includes(decision)) {
        filter.decision = decision;
    }
    if (actionType &&
        [
            'AGENT_CREATED',
            'STAGE_CHANGED',
            'ACTION_ALLOWED',
            'ACTION_BLOCKED',
            'ACTION_ESCALATED',
            'AGENT_RETIRED',
            'POLICY_UPDATED',
        ].includes(actionType)) {
        filter.actionType = actionType;
    }
    const [logs, total] = await Promise.all([
        models_1.AuditLog.find(filter)
            .sort({ timestamp: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        models_1.AuditLog.countDocuments(filter),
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
//# sourceMappingURL=auditController.js.map