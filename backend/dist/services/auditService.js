"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordAuditLog = recordAuditLog;
const models_1 = require("../models");
async function recordAuditLog(input) {
    return models_1.AuditLog.create({
        timestamp: new Date(),
        actorName: input.actorName,
        actorRole: input.actorRole,
        actionType: input.actionType,
        agentName: input.agentName,
        details: input.details,
        decision: input.decision,
    });
}
//# sourceMappingURL=auditService.js.map