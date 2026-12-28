import mongoose, { Document, Schema } from 'mongoose';

export type AuditActionType =
  | 'AGENT_CREATED'
  | 'STAGE_CHANGED'
  | 'ACTION_ALLOWED'
  | 'ACTION_BLOCKED'
  | 'ACTION_ESCALATED'
  | 'AGENT_RETIRED'
  | 'POLICY_UPDATED';

export type AuditDecision = 'ALLOWED' | 'BLOCKED' | 'ESCALATED' | 'INFO';

export interface IAuditLog extends Document {
  timestamp: Date;
  actorName: string;
  actorRole: string;
  actionType: AuditActionType;
  agentName: string;
  details: string;
  decision: AuditDecision;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    timestamp: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    actorName: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
    },
    actorRole: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
    },
    actionType: {
      type: String,
      enum: [
        'AGENT_CREATED',
        'STAGE_CHANGED',
        'ACTION_ALLOWED',
        'ACTION_BLOCKED',
        'ACTION_ESCALATED',
        'AGENT_RETIRED',
        'POLICY_UPDATED',
      ],
      required: true,
      immutable: true,
    },
    agentName: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
    },
    details: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
    },
    decision: {
      type: String,
      enum: ['ALLOWED', 'BLOCKED', 'ESCALATED', 'INFO'],
      required: true,
      immutable: true,
    },
  },
  {
    versionKey: false,
  }
);

// Enforce append-only immutability on audit logs
const immutableError = new Error('AuditLog is append-only and cannot be modified or deleted.');
auditLogSchema.pre(
  ['updateOne', 'updateMany', 'findOneAndUpdate', 'deleteOne', 'deleteMany', 'findOneAndDelete'],
  function (next) {
    next(immutableError);
  }
);

auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ actionType: 1, decision: 1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
