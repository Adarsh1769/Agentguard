import mongoose, { Document, Schema, Types } from 'mongoose';

export type ApprovalType = 'LIFECYCLE_PROMOTION' | 'RUNTIME_ACTION';
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

export interface IApprovalRequest extends Document {
  agentId: Types.ObjectId;
  type: ApprovalType;
  actionDescription: string;
  amount?: number;
  aiRiskSummary: string;
  status: ApprovalStatus;
  requestedBy: Types.ObjectId;
  reviewedBy?: Types.ObjectId;
  reviewComment?: string;
  reviewedAt?: Date;
  createdAt: Date;
}

const approvalRequestSchema = new Schema<IApprovalRequest>(
  {
    agentId: {
      type: Schema.Types.ObjectId,
      ref: 'Agent',
      required: true,
    },
    type: {
      type: String,
      enum: ['LIFECYCLE_PROMOTION', 'RUNTIME_ACTION'],
      required: true,
    },
    actionDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    amount: {
      type: Number,
      min: 0,
    },
    aiRiskSummary: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
      required: true,
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewComment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    reviewedAt: {
      type: Date,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

approvalRequestSchema.index({ status: 1, createdAt: -1 });

export const ApprovalRequest = mongoose.model<IApprovalRequest>(
  'ApprovalRequest',
  approvalRequestSchema
);
