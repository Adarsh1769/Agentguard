"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listApprovals = listApprovals;
exports.decideApproval = decideApproval;
const models_1 = require("../models");
const errorHandler_1 = require("../middleware/errorHandler");
const auditService_1 = require("../services/auditService");
const apiKey_1 = require("../utils/apiKey");
const lifecycle_1 = require("../utils/lifecycle");
async function listApprovals(req, res) {
    const status = (0, lifecycle_1.getQueryString)(req.query.status);
    const type = (0, lifecycle_1.getQueryString)(req.query.type);
    const filter = {};
    if (status && ['Pending', 'Approved', 'Rejected'].includes(status)) {
        filter.status = status;
    }
    if (type && ['LIFECYCLE_PROMOTION', 'RUNTIME_ACTION'].includes(type)) {
        filter.type = type;
    }
    const approvals = await models_1.ApprovalRequest.find(filter)
        .populate('agentId', 'name department riskTier permissions status evaluationScore isOrphan')
        .populate('requestedBy', 'name email role')
        .populate('reviewedBy', 'name email role')
        .sort({ createdAt: -1 })
        .lean();
    const pendingCount = await models_1.ApprovalRequest.countDocuments({ status: 'Pending' });
    res.json({ approvals, pendingCount });
}
async function decideApproval(req, res) {
    if (!req.user)
        throw new errorHandler_1.HttpError(401, 'Authentication required.');
    const id = (0, lifecycle_1.getParam)(req.params.id);
    const { decision, reviewComment } = req.body;
    const approval = await models_1.ApprovalRequest.findById(id);
    if (!approval) {
        throw new errorHandler_1.HttpError(404, 'Approval request not found.');
    }
    if (approval.status !== 'Pending') {
        throw new errorHandler_1.HttpError(400, `This request has already been ${approval.status.toLowerCase()}.`);
    }
    const agent = await models_1.Agent.findById(approval.agentId);
    if (!agent) {
        throw new errorHandler_1.HttpError(404, 'Associated agent not found.');
    }
    approval.status = decision;
    approval.reviewedBy = req.user.id;
    approval.reviewComment = reviewComment;
    approval.reviewedAt = new Date();
    await approval.save();
    let agentPromoted = false;
    if (decision === 'Approved' && approval.type === 'LIFECYCLE_PROMOTION') {
        if (agent.status === 'Testing' && agent.evaluationScore >= 80) {
            agent.status = 'Live';
            agent.mockApiKey = (0, apiKey_1.generateMockApiKey)('ag_live');
            await agent.save();
            agentPromoted = true;
            await (0, auditService_1.recordAuditLog)({
                actorName: req.user.name,
                actorRole: req.user.role,
                actionType: 'STAGE_CHANGED',
                agentName: agent.name,
                details: `Lifecycle promotion approved (Testing -> Live). Comment: ${reviewComment}`,
                decision: 'ALLOWED',
            });
        }
        else {
            await (0, auditService_1.recordAuditLog)({
                actorName: req.user.name,
                actorRole: req.user.role,
                actionType: 'ACTION_ALLOWED',
                agentName: agent.name,
                details: `Promotion approval recorded, but agent state (${agent.status}, score ${agent.evaluationScore}) prevented automatic move. Comment: ${reviewComment}`,
                decision: 'INFO',
            });
        }
    }
    else if (decision === 'Approved') {
        await (0, auditService_1.recordAuditLog)({
            actorName: req.user.name,
            actorRole: req.user.role,
            actionType: 'ACTION_ALLOWED',
            agentName: agent.name,
            details: `Escalated runtime action APPROVED: "${approval.actionDescription}". Comment: ${reviewComment}`,
            decision: 'ALLOWED',
        });
    }
    else {
        await (0, auditService_1.recordAuditLog)({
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
//# sourceMappingURL=approvalController.js.map