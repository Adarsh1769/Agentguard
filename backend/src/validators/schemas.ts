import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  role: z.enum(['admin', 'approver', 'owner']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const createAgentSchema = z.object({
  name: z.string().trim().min(2, 'Agent name must be at least 2 characters').max(120),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
  department: z.string().trim().min(2, 'Department is required').max(100),
  businessOwner: z.string().trim().max(120).optional().default(''),
  technicalOwner: z.string().trim().optional(),
  riskTier: z.enum(['Low', 'Medium', 'High']),
  permissions: z.enum(['Read-Only', 'Read-Write']),
  evaluationScore: z.coerce.number().min(0).max(100).optional().default(0),
});

export const updateAgentSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(5).max(1000).optional(),
  department: z.string().trim().min(2).max(100).optional(),
  businessOwner: z.string().trim().max(120).optional(),
  riskTier: z.enum(['Low', 'Medium', 'High']).optional(),
  permissions: z.enum(['Read-Only', 'Read-Write']).optional(),
  evaluationScore: z.coerce.number().min(0).max(100).optional(),
});

export const stageChangeSchema = z.object({
  targetStage: z.enum(['Draft', 'Testing', 'Live', 'Retired']),
  comment: z.string().trim().max(500).optional(),
});

export const simulatorSchema = z.object({
  agentId: z.string().trim().min(1, 'agentId is required'),
  actionDescription: z.string().trim().min(5, 'Describe the action to simulate').max(1000),
  actionType: z.enum(['read', 'write', 'external']),
  amount: z.coerce.number().min(0).optional(),
});

export const approvalDecisionSchema = z.object({
  decision: z.enum(['Approved', 'Rejected']),
  reviewComment: z.string().trim().min(3, 'A review comment is mandatory (min 3 characters)').max(1000),
});

export const updatePolicySchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  description: z.string().trim().max(1000).optional(),
  maxAutoApproveAmount: z.coerce.number().min(0).max(100_000_000).optional(),
  allowExternalActions: z.boolean().optional(),
  requireApprovalForHighRisk: z.boolean().optional(),
});
