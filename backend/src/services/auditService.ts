import { AuditLog, type AuditActionType, type AuditDecision, type IAuditLog } from '../models';

export interface LogAuditInput {
  actorName: string;
  actorRole: string;
  actionType: AuditActionType;
  agentName: string;
  details: string;
  decision: AuditDecision;
}

export async function recordAuditLog(input: LogAuditInput): Promise<IAuditLog> {
  return AuditLog.create({
    timestamp: new Date(),
    actorName: input.actorName,
    actorRole: input.actorRole,
    actionType: input.actionType,
    agentName: input.agentName,
    details: input.details,
    decision: input.decision,
  });
}
