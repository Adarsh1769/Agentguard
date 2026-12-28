"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePolicySchema = exports.approvalDecisionSchema = exports.simulatorSchema = exports.stageChangeSchema = exports.updateAgentSchema = exports.createAgentSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
    email: zod_1.z.string().trim().email('Valid email is required'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters').max(100),
    role: zod_1.z.enum(['admin', 'approver', 'owner']).optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email('Valid email is required'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.createAgentSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, 'Agent name must be at least 2 characters').max(120),
    description: zod_1.z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
    department: zod_1.z.string().trim().min(2, 'Department is required').max(100),
    businessOwner: zod_1.z.string().trim().max(120).optional().default(''),
    technicalOwner: zod_1.z.string().trim().optional(),
    riskTier: zod_1.z.enum(['Low', 'Medium', 'High']),
    permissions: zod_1.z.enum(['Read-Only', 'Read-Write']),
    evaluationScore: zod_1.z.coerce.number().min(0).max(100).optional().default(0),
});
exports.updateAgentSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(120).optional(),
    description: zod_1.z.string().trim().min(5).max(1000).optional(),
    department: zod_1.z.string().trim().min(2).max(100).optional(),
    businessOwner: zod_1.z.string().trim().max(120).optional(),
    riskTier: zod_1.z.enum(['Low', 'Medium', 'High']).optional(),
    permissions: zod_1.z.enum(['Read-Only', 'Read-Write']).optional(),
    evaluationScore: zod_1.z.coerce.number().min(0).max(100).optional(),
});
exports.stageChangeSchema = zod_1.z.object({
    targetStage: zod_1.z.enum(['Draft', 'Testing', 'Live', 'Retired']),
    comment: zod_1.z.string().trim().max(500).optional(),
});
exports.simulatorSchema = zod_1.z.object({
    agentId: zod_1.z.string().trim().min(1, 'agentId is required'),
    actionDescription: zod_1.z.string().trim().min(5, 'Describe the action to simulate').max(1000),
    actionType: zod_1.z.enum(['read', 'write', 'external']),
    amount: zod_1.z.coerce.number().min(0).optional(),
});
exports.approvalDecisionSchema = zod_1.z.object({
    decision: zod_1.z.enum(['Approved', 'Rejected']),
    reviewComment: zod_1.z.string().trim().min(3, 'A review comment is mandatory (min 3 characters)').max(1000),
});
exports.updatePolicySchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(150).optional(),
    description: zod_1.z.string().trim().max(1000).optional(),
    maxAutoApproveAmount: zod_1.z.coerce.number().min(0).max(100_000_000).optional(),
    allowExternalActions: zod_1.z.boolean().optional(),
    requireApprovalForHighRisk: zod_1.z.boolean().optional(),
});
//# sourceMappingURL=schemas.js.map