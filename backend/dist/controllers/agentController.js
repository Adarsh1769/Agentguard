"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listAgents = listAgents;
exports.getAgentById = getAgentById;
exports.createAgent = createAgent;
exports.updateAgent = updateAgent;
exports.changeAgentStage = changeAgentStage;
const models_1 = require("../models");
const errorHandler_1 = require("../middleware/errorHandler");
const auditService_1 = require("../services/auditService");
const geminiService_1 = require("../services/geminiService");
const apiKey_1 = require("../utils/apiKey");
const lifecycle_1 = require("../utils/lifecycle");
async function getActivePolicy() {
    const existing = await models_1.Policy.findOne().sort({ updatedAt: -1 });
    if (existing)
        return existing;
    return models_1.Policy.create({});
}
async function listAgents(req, res) {
    const search = (0, lifecycle_1.getQueryString)(req.query.search);
    const status = (0, lifecycle_1.getQueryString)(req.query.status);
    const riskTier = (0, lifecycle_1.getQueryString)(req.query.riskTier);
    const orphan = (0, lifecycle_1.getQueryString)(req.query.orphan);
    const filter = {};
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
    }
    else if (orphan === 'false') {
        filter.isOrphan = false;
    }
    const agents = await models_1.Agent.find(filter)
        .populate('technicalOwner', 'name email role')
        .sort({ updatedAt: -1 })
        .lean();
    res.json({ agents, total: agents.length });
}
async function getAgentById(req, res) {
    const id = (0, lifecycle_1.getParam)(req.params.id);
    const agent = await models_1.Agent.findById(id).populate('technicalOwner', 'name email role').lean();
    if (!agent) {
        throw new errorHandler_1.HttpError(404, 'Agent not found.');
    }
    res.json({ agent });
}
async function createAgent(req, res) {
    if (!req.user)
        throw new errorHandler_1.HttpError(401, 'Authentication required.');
    const { name, description, department, businessOwner, technicalOwner, riskTier, permissions, evaluationScore } = req.body;
    const trimmedOwner = (businessOwner ?? '').trim();
    const agent = await models_1.Agent.create({
        name,
        description,
        department,
        businessOwner: trimmedOwner,
        isOrphan: trimmedOwner.length === 0,
        technicalOwner: technicalOwner || req.user.id,
        riskTier,
        permissions,
        status: 'Draft',
        mockApiKey: (0, apiKey_1.generateMockApiKey)('ag_draft'),
        evaluationScore: evaluationScore ?? 0,
    });
    await agent.populate('technicalOwner', 'name email role');
    await (0, auditService_1.recordAuditLog)({
        actorName: req.user.name,
        actorRole: req.user.role,
        actionType: 'AGENT_CREATED',
        agentName: agent.name,
        details: `Registered in ${agent.department} (${agent.riskTier} risk, ${agent.permissions})${agent.isOrphan ? ' — flagged as ORPHAN (missing business owner).' : '.'}`,
        decision: 'INFO',
    });
    res.status(201).json({ agent });
}
async function updateAgent(req, res) {
    if (!req.user)
        throw new errorHandler_1.HttpError(401, 'Authentication required.');
    const id = (0, lifecycle_1.getParam)(req.params.id);
    const agent = await models_1.Agent.findById(id);
    if (!agent) {
        throw new errorHandler_1.HttpError(404, 'Agent not found.');
    }
    const updates = req.body;
    if (updates.name !== undefined)
        agent.name = updates.name;
    if (updates.description !== undefined)
        agent.description = updates.description;
    if (updates.department !== undefined)
        agent.department = updates.department;
    if (updates.businessOwner !== undefined) {
        const trimmed = updates.businessOwner.trim();
        agent.businessOwner = trimmed;
        agent.isOrphan = trimmed.length === 0;
    }
    if (updates.riskTier !== undefined)
        agent.riskTier = updates.riskTier;
    if (updates.permissions !== undefined)
        agent.permissions = updates.permissions;
    if (updates.evaluationScore !== undefined)
        agent.evaluationScore = updates.evaluationScore;
    await agent.save();
    await agent.populate('technicalOwner', 'name email role');
    res.json({ agent });
}
async function changeAgentStage(req, res) {
    if (!req.user)
        throw new errorHandler_1.HttpError(401, 'Authentication required.');
    const id = (0, lifecycle_1.getParam)(req.params.id);
    const { targetStage, comment } = req.body;
    const agent = await models_1.Agent.findById(id).populate('technicalOwner', 'name email role');
    if (!agent) {
        throw new errorHandler_1.HttpError(404, 'Agent not found.');
    }
    const currentStage = agent.status;
    if (currentStage === targetStage) {
        throw new errorHandler_1.HttpError(400, `Agent is already in "${currentStage}" stage.`);
    }
    if (currentStage === 'Draft' && targetStage === 'Live') {
        throw new errorHandler_1.HttpError(400, 'Invalid lifecycle transition: agents cannot jump directly from Draft to Live. Promote to Testing first.');
    }
    if (!(0, lifecycle_1.isValidTransition)(currentStage, targetStage)) {
        throw new errorHandler_1.HttpError(400, `Invalid lifecycle transition from "${currentStage}" to "${targetStage}". Strict path is Draft -> Testing -> Live -> Retired.`);
    }
    // Gate: Testing -> Live requires evaluationScore >= 80
    if (currentStage === 'Testing' && targetStage === 'Live') {
        if (agent.evaluationScore < 80) {
            await (0, auditService_1.recordAuditLog)({
                actorName: req.user.name,
                actorRole: req.user.role,
                actionType: 'ACTION_BLOCKED',
                agentName: agent.name,
                details: `Promotion Testing -> Live blocked: evaluation score ${agent.evaluationScore}/100 is below required threshold of 80.`,
                decision: 'BLOCKED',
            });
            throw new errorHandler_1.HttpError(400, `Cannot promote to Live: evaluationScore (${agent.evaluationScore}/100) must be at least 80.`);
        }
        // If user is owner, create Pending ApprovalRequest instead of immediate promotion
        if (req.user.role === 'owner') {
            const existingPending = await models_1.ApprovalRequest.findOne({
                agentId: agent._id,
                type: 'LIFECYCLE_PROMOTION',
                status: 'Pending',
            }).lean();
            if (existingPending) {
                throw new errorHandler_1.HttpError(409, 'A pending lifecycle promotion approval request already exists for this agent.');
            }
            const policy = await getActivePolicy();
            const summaryResult = await (0, geminiService_1.generateRiskSummary)({
                context: 'LIFECYCLE_PROMOTION',
                agentName: agent.name,
                department: agent.department,
                riskTier: agent.riskTier,
                permissions: agent.permissions,
                status: agent.status,
                evaluationScore: agent.evaluationScore,
                isOrphan: agent.isOrphan,
                actionDescription: comment || `Request to promote agent "${agent.name}" from Testing to Live production.`,
                decision: 'ESCALATED',
                triggeredRule: 'Owner role cannot self-promote an agent to Live; Admin or Approver sign-off is required',
                policy: {
                    name: policy.name,
                    maxAutoApproveAmount: policy.maxAutoApproveAmount,
                    allowExternalActions: policy.allowExternalActions,
                    requireApprovalForHighRisk: policy.requireApprovalForHighRisk,
                },
            });
            const approvalRequest = await models_1.ApprovalRequest.create({
                agentId: agent._id,
                type: 'LIFECYCLE_PROMOTION',
                actionDescription: comment || `Promote "${agent.name}" from Testing to Live (Eval Score: ${agent.evaluationScore}/100)`,
                aiRiskSummary: summaryResult.summary,
                status: 'Pending',
                requestedBy: req.user.id,
            });
            await approvalRequest.populate([
                { path: 'agentId', select: 'name department riskTier status evaluationScore isOrphan' },
                { path: 'requestedBy', select: 'name email role' },
            ]);
            await (0, auditService_1.recordAuditLog)({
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
        agent.mockApiKey = (0, apiKey_1.generateMockApiKey)('ag_test');
    }
    else if (targetStage === 'Live') {
        agent.mockApiKey = (0, apiKey_1.generateMockApiKey)('ag_live');
    }
    else if (targetStage === 'Retired') {
        agent.mockApiKey = 'REVOKED';
    }
    await agent.save();
    await (0, auditService_1.recordAuditLog)({
        actorName: req.user.name,
        actorRole: req.user.role,
        actionType: targetStage === 'Retired' ? 'AGENT_RETIRED' : 'STAGE_CHANGED',
        agentName: agent.name,
        details: targetStage === 'Retired'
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
//# sourceMappingURL=agentController.js.map