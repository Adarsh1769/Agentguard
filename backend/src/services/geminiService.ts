import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env';

export interface RiskSummaryInput {
  context: 'RUNTIME_ACTION' | 'LIFECYCLE_PROMOTION';
  agentName: string;
  department: string;
  riskTier: string;
  permissions: string;
  status: string;
  evaluationScore: number;
  isOrphan: boolean;
  actionDescription: string;
  actionType?: string;
  amount?: number;
  decision: 'ALLOWED' | 'BLOCKED' | 'ESCALATED';
  triggeredRule: string;
  policy: {
    name: string;
    maxAutoApproveAmount: number;
    allowExternalActions: boolean;
    requireApprovalForHighRisk: boolean;
  };
}

export interface RiskSummaryResult {
  summary: string;
  source: 'gemini' | 'fallback';
  model: string;
}

let cachedClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI | null {
  if (!env.geminiApiKey) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return cachedClient;
}

function buildFallbackSummary(input: RiskSummaryInput): string {
  const orphanNote = input.isOrphan
    ? ' Note that this agent has no assigned business owner (orphan flag active), increasing governance exposure.'
    : '';
  const amountText =
    typeof input.amount === 'number' && input.amount > 0
      ? ` involving \$${input.amount.toLocaleString('en-US')}`
      : '';

  if (input.context === 'LIFECYCLE_PROMOTION') {
    return (
      `Promotion request for ${input.agentName} (${input.riskTier} risk, evaluation score ${input.evaluationScore}/100) was ${input.decision.toLowerCase()} under "${input.policy.name}" because ${input.triggeredRule}.${orphanNote} ` +
      `Human governance review is advised to confirm operational controls and accountability before granting live production credentials.`
    );
  }

  return (
    `The ${input.actionType ?? 'runtime'} action${amountText} requested by ${input.agentName} (${input.department}, ${input.riskTier} risk, ${input.permissions}) was marked ${input.decision} under "${input.policy.name}": ${input.triggeredRule}.${orphanNote} ` +
    `${
      input.decision === 'ALLOWED'
        ? 'Action parameters remain within automated enterprise guardrails and are recorded in the immutable audit trail.'
        : input.decision === 'ESCALATED'
          ? 'Automatic execution has been paused pending explicit review and sign-off from an authorized approver.'
          : 'Execution was deterministically denied to prevent policy drift or unauthorized state changes.'
    }`
  );
}

export async function generateRiskSummary(input: RiskSummaryInput): Promise<RiskSummaryResult> {
  const client = getClient();
  if (!client) {
    return {
      summary: buildFallbackSummary(input),
      source: 'fallback',
      model: 'deterministic-policy-engine',
    };
  }

  const prompt = [
    `Governance Context: ${input.context}`,
    `Agent: ${input.agentName} | Dept: ${input.department} | Status: ${input.status} | Risk Tier: ${input.riskTier} | Permissions: ${input.permissions} | Eval Score: ${input.evaluationScore}/100 | Orphan: ${input.isOrphan}`,
    `Action Type: ${input.actionType ?? 'lifecycle'} | Amount: ${input.amount !== undefined ? `$${input.amount}` : 'N/A'}`,
    `Description: ${input.actionDescription}`,
    `Company Policy (${input.policy.name}): maxAutoApproveAmount=$${input.policy.maxAutoApproveAmount}, allowExternalActions=${input.policy.allowExternalActions}, requireApprovalForHighRisk=${input.policy.requireApprovalForHighRisk}`,
    `Deterministic Decision: ${input.decision}`,
    `Rule Triggered: ${input.triggeredRule}`,
  ].join('\n');

  try {
    const interaction = await client.interactions.create({
      model: env.geminiModel,
      store: false,
      system_instruction:
        'You are an Enterprise AI Governance & Risk Compliance Analyst. Write a crisp, authoritative 2-sentence compliance summary explaining why the deterministic decision matches the company policy and stating the recommended next step. Do not use markdown, bullet points, or headings.',
      input: prompt,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      throw new Error('Empty Gemini response.');
    }
    return {
      summary: text,
      source: 'gemini',
      model: env.geminiModel,
    };
  } catch (err) {
    console.warn('[gemini] Falling back to deterministic summary:', err instanceof Error ? err.message : err);
    return {
      summary: buildFallbackSummary(input),
      source: 'fallback',
      model: 'deterministic-policy-engine',
    };
  }
}
