"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("./config/db");
const models_1 = require("./models");
const apiKey_1 = require("./utils/apiKey");
async function seed() {
    await (0, db_1.connectDatabase)();
    console.log('[seed] Clearing existing collections...');
    await Promise.all([
        models_1.AuditLog.collection.deleteMany({}),
        models_1.ApprovalRequest.deleteMany({}),
        models_1.Agent.deleteMany({}),
        models_1.Policy.deleteMany({}),
        models_1.User.deleteMany({}),
    ]);
    console.log('[seed] Creating demo users...');
    const [adminHash, approverHash, ownerHash] = await Promise.all([
        bcryptjs_1.default.hash('Admin@123', 10),
        bcryptjs_1.default.hash('Approver@123', 10),
        bcryptjs_1.default.hash('Owner@123', 10),
    ]);
    const [admin, approver, owner] = await models_1.User.insertMany([
        {
            name: 'Elena Vance',
            email: 'admin@agentguard.ai',
            password: adminHash,
            role: 'admin',
        },
        {
            name: 'Marcus Chen',
            email: 'approver@agentguard.ai',
            password: approverHash,
            role: 'approver',
        },
        {
            name: 'Priya Nair',
            email: 'owner@agentguard.ai',
            password: ownerHash,
            role: 'owner',
        },
    ]);
    console.log('[seed] Creating default governance policy...');
    await models_1.Policy.create({
        name: 'Global Enterprise AI Guardrails v2.4',
        description: 'Enforces strict spend ceilings, external API egress restrictions, and mandatory human-in-the-loop review for High-risk autonomous agents.',
        maxAutoApproveAmount: 50000,
        allowExternalActions: false,
        requireApprovalForHighRisk: true,
        updatedBy: admin._id,
    });
    console.log('[seed] Creating 6 enterprise AI agents...');
    const [treasury, hr, refund, vendor, legacy, socBot] = await models_1.Agent.insertMany([
        {
            name: 'Treasury Wire Copilot',
            description: 'Automates liquidity forecasting, reconciles multi-currency bank ledgers, and drafts outbound vendor wire settlements for CFO approval.',
            department: 'Finance',
            businessOwner: 'Sarah Jenkins',
            isOrphan: false,
            technicalOwner: owner._id,
            riskTier: 'High',
            permissions: 'Read-Write',
            status: 'Live',
            mockApiKey: (0, apiKey_1.generateMockApiKey)('ag_live'),
            evaluationScore: 94,
        },
        {
            name: 'HR Onboarding Concierge',
            description: 'Provisions welcome checklists, answers policy questions from the employee handbook, and updates onboarding ticket states in Jira.',
            department: 'People Ops',
            businessOwner: 'David Kim',
            isOrphan: false,
            technicalOwner: owner._id,
            riskTier: 'Low',
            permissions: 'Read-Write',
            status: 'Live',
            mockApiKey: (0, apiKey_1.generateMockApiKey)('ag_live'),
            evaluationScore: 91,
        },
        {
            name: 'Customer Refund Resolver',
            description: 'Triages billing disputes, validates order eligibility against SLA windows, and issues automated partial refunds up to policy limits.',
            department: 'Customer Support',
            businessOwner: 'Hannah Brooks',
            isOrphan: false,
            technicalOwner: admin._id,
            riskTier: 'Medium',
            permissions: 'Read-Write',
            status: 'Live',
            mockApiKey: (0, apiKey_1.generateMockApiKey)('ag_live'),
            evaluationScore: 88,
        },
        {
            name: 'Vendor Risk Analyzer',
            description: 'Ingests SOC 2 Type II reports, parses sub-processor questionnaires, and calculates security compliance scores for procurement reviews.',
            department: 'Procurement',
            businessOwner: 'Raj Patel',
            isOrphan: false,
            technicalOwner: owner._id,
            riskTier: 'High',
            permissions: 'Read-Only',
            status: 'Testing',
            mockApiKey: (0, apiKey_1.generateMockApiKey)('ag_test'),
            evaluationScore: 86,
        },
        {
            name: 'SOC Phishing Triage Bot',
            description: 'Classifies suspicious inbound email headers, extracts IOC URLs, and prepares quarantine recommendations for SecOps analysts.',
            department: 'Security',
            businessOwner: '',
            isOrphan: true,
            technicalOwner: owner._id,
            riskTier: 'Medium',
            permissions: 'Read-Only',
            status: 'Draft',
            mockApiKey: (0, apiKey_1.generateMockApiKey)('ag_draft'),
            evaluationScore: 64,
        },
        {
            name: 'Legacy Invoice Scraper',
            description: 'Deprecated OCR batch agent previously used to ingest PDF supplier invoices before migration to the unified ERP ingestion pipeline.',
            department: 'Finance',
            businessOwner: 'Claire Moreau',
            isOrphan: false,
            technicalOwner: admin._id,
            riskTier: 'Medium',
            permissions: 'Read-Only',
            status: 'Retired',
            mockApiKey: 'REVOKED',
            evaluationScore: 72,
        },
    ]);
    console.log('[seed] Creating sample pending approvals...');
    await models_1.ApprovalRequest.insertMany([
        {
            agentId: treasury._id,
            type: 'RUNTIME_ACTION',
            actionDescription: '[WRITE] Execute quarterly cloud infrastructure settlement wire to AWS US-East',
            amount: 84500,
            aiRiskSummary: 'The write action involving $84,500 requested by Treasury Wire Copilot (Finance, High risk, Read-Write) was escalated because it exceeds the $50,000 auto-approval threshold and targets a High-risk agent. Automatic execution has been paused pending dual-control manager review.',
            status: 'Pending',
            requestedBy: owner._id,
        },
        {
            agentId: vendor._id,
            type: 'LIFECYCLE_PROMOTION',
            actionDescription: 'Promote "Vendor Risk Analyzer" from Testing to Live (Eval Score: 86/100)',
            aiRiskSummary: 'Vendor Risk Analyzer meets the mandatory evaluation threshold (86/100) for production promotion under Read-Only permissions. Because it carries a High risk tier, Approver sign-off is required before live API credentials are issued.',
            status: 'Pending',
            requestedBy: owner._id,
        },
    ]);
    console.log('[seed] Creating sample immutable audit logs...');
    const now = Date.now();
    const minsAgo = (m) => new Date(now - m * 60_000);
    await models_1.AuditLog.insertMany([
        {
            timestamp: minsAgo(480),
            actorName: admin.name,
            actorRole: admin.role,
            actionType: 'POLICY_UPDATED',
            agentName: 'GLOBAL_POLICY',
            details: 'Initialized "Global Enterprise AI Guardrails v2.4" with maxAutoApproveAmount=$50,000, allowExternalActions=false, requireApprovalForHighRisk=true.',
            decision: 'INFO',
        },
        {
            timestamp: minsAgo(410),
            actorName: admin.name,
            actorRole: admin.role,
            actionType: 'AGENT_RETIRED',
            agentName: legacy.name,
            details: 'Agent retired from Live. API key automatically set to REVOKED. Reason: Migrated to ERP v4.',
            decision: 'BLOCKED',
        },
        {
            timestamp: minsAgo(320),
            actorName: owner.name,
            actorRole: owner.role,
            actionType: 'AGENT_CREATED',
            agentName: socBot.name,
            details: 'Registered in Security (Medium risk, Read-Only) — flagged as ORPHAN (missing business owner).',
            decision: 'INFO',
        },
        {
            timestamp: minsAgo(260),
            actorName: approver.name,
            actorRole: approver.role,
            actionType: 'STAGE_CHANGED',
            agentName: hr.name,
            details: 'Transitioned Testing -> Live after achieving evaluation score 91/100.',
            decision: 'ALLOWED',
        },
        {
            timestamp: minsAgo(190),
            actorName: owner.name,
            actorRole: owner.role,
            actionType: 'ACTION_ALLOWED',
            agentName: refund.name,
            details: 'Simulated WRITE action ($145): "Issue partial SLA delay refund for ticket #88412" — All enterprise runtime guardrails passed.',
            decision: 'ALLOWED',
        },
        {
            timestamp: minsAgo(140),
            actorName: owner.name,
            actorRole: owner.role,
            actionType: 'ACTION_BLOCKED',
            agentName: vendor.name,
            details: 'Simulated EXTERNAL action: "Post vendor risk summary to external Slack webhook" — Global policy prohibits external outbound actions.',
            decision: 'BLOCKED',
        },
        {
            timestamp: minsAgo(95),
            actorName: owner.name,
            actorRole: owner.role,
            actionType: 'ACTION_BLOCKED',
            agentName: legacy.name,
            details: 'Simulated READ action: "Query archived 2024 supplier PDFs" — Agent is Retired and its API key has been REVOKED.',
            decision: 'BLOCKED',
        },
        {
            timestamp: minsAgo(55),
            actorName: owner.name,
            actorRole: owner.role,
            actionType: 'ACTION_ESCALATED',
            agentName: treasury.name,
            details: 'Simulated WRITE action ($84,500): "Execute quarterly cloud infrastructure settlement wire" — Exceeds $50,000 max auto-approve limit.',
            decision: 'ESCALATED',
        },
        {
            timestamp: minsAgo(25),
            actorName: owner.name,
            actorRole: owner.role,
            actionType: 'ACTION_ESCALATED',
            agentName: vendor.name,
            details: 'Promotion Testing -> Live escalated to Approval Queue (owner role cannot self-promote).',
            decision: 'ESCALATED',
        },
        {
            timestamp: minsAgo(8),
            actorName: approver.name,
            actorRole: approver.role,
            actionType: 'ACTION_ALLOWED',
            agentName: hr.name,
            details: 'Simulated READ action: "Fetch Q4 parental leave FAQ entry" — All enterprise runtime guardrails passed.',
            decision: 'ALLOWED',
        },
    ]);
    console.log('\n[seed] Seed completed successfully!');
    console.log('  Demo Accounts:');
    console.log('    Admin    : admin@agentguard.ai    / Admin@123');
    console.log('    Approver : approver@agentguard.ai / Approver@123');
    console.log('    Owner    : owner@agentguard.ai    / Owner@123');
    await (0, db_1.disconnectDatabase)();
}
seed().catch(async (err) => {
    console.error('[seed] Failed:', err);
    await (0, db_1.disconnectDatabase)();
    process.exit(1);
});
//# sourceMappingURL=seed.js.map