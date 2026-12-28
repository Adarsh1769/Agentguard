import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPolicy extends Document {
  name: string;
  description: string;
  maxAutoApproveAmount: number;
  allowExternalActions: boolean;
  requireApprovalForHighRisk: boolean;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const policySchema = new Schema<IPolicy>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      default: 'Enterprise AI Governance Policy',
    },
    description: {
      type: String,
      trim: true,
      default: 'Global guardrails governing autonomous AI agent runtime actions and promotions.',
    },
    maxAutoApproveAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 50000,
    },
    allowExternalActions: {
      type: Boolean,
      required: true,
      default: false,
    },
    requireApprovalForHighRisk: {
      type: Boolean,
      required: true,
      default: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Policy = mongoose.model<IPolicy>('Policy', policySchema);
