"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPolicies = getPolicies;
exports.updatePolicy = updatePolicy;
const models_1 = require("../models");
const errorHandler_1 = require("../middleware/errorHandler");
const auditService_1 = require("../services/auditService");
async function getPolicies(_req, res) {
    let policy = await models_1.Policy.findOne().populate('updatedBy', 'name email role').sort({ updatedAt: -1 });
    if (!policy) {
        policy = await models_1.Policy.create({});
    }
    res.json({ policy });
}
async function updatePolicy(req, res) {
    if (!req.user)
        throw new errorHandler_1.HttpError(401, 'Authentication required.');
    const updates = req.body;
    let policy = await models_1.Policy.findOne().sort({ updatedAt: -1 });
    if (!policy) {
        policy = new models_1.Policy({});
    }
    const changes = [];
    if (updates.name !== undefined && updates.name !== policy.name) {
        changes.push(`name="${updates.name}"`);
        policy.name = updates.name;
    }
    if (updates.description !== undefined && updates.description !== policy.description) {
        changes.push('description updated');
        policy.description = updates.description;
    }
    if (updates.maxAutoApproveAmount !== undefined &&
        updates.maxAutoApproveAmount !== policy.maxAutoApproveAmount) {
        changes.push(`maxAutoApproveAmount: $${policy.maxAutoApproveAmount.toLocaleString('en-US')} -> $${updates.maxAutoApproveAmount.toLocaleString('en-US')}`);
        policy.maxAutoApproveAmount = updates.maxAutoApproveAmount;
    }
    if (updates.allowExternalActions !== undefined &&
        updates.allowExternalActions !== policy.allowExternalActions) {
        changes.push(`allowExternalActions: ${policy.allowExternalActions} -> ${updates.allowExternalActions}`);
        policy.allowExternalActions = updates.allowExternalActions;
    }
    if (updates.requireApprovalForHighRisk !== undefined &&
        updates.requireApprovalForHighRisk !== policy.requireApprovalForHighRisk) {
        changes.push(`requireApprovalForHighRisk: ${policy.requireApprovalForHighRisk} -> ${updates.requireApprovalForHighRisk}`);
        policy.requireApprovalForHighRisk = updates.requireApprovalForHighRisk;
    }
    policy.updatedBy = req.user.id;
    await policy.save();
    await policy.populate('updatedBy', 'name email role');
    await (0, auditService_1.recordAuditLog)({
        actorName: req.user.name,
        actorRole: req.user.role,
        actionType: 'POLICY_UPDATED',
        agentName: 'GLOBAL_POLICY',
        details: changes.length > 0
            ? `Updated policy "${policy.name}": ${changes.join(', ')}.`
            : `Saved policy "${policy.name}" with no parameter changes.`,
        decision: 'INFO',
    });
    res.json({ policy });
}
//# sourceMappingURL=policyController.js.map