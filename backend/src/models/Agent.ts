import mongoose, { Document, Schema, Types } from 'mongoose';
import { generateMockApiKey } from '../utils/apiKey';
import { AgentStatus } from '../utils/lifecycle';

export type RiskTier = 'Low' | 'Medium' | 'High';
export type AgentPermissions = 'Read-Only' | 'Read-Write';

export interface IAgent extends Document {
  name: string;
  description: string;
  department: string;
  businessOwner: string;
  isOrphan: boolean;
  technicalOwner: Types.ObjectId;
  riskTier: RiskTier;
  permissions: AgentPermissions;
  status: AgentStatus;
  mockApiKey: string;
  evaluationScore: number;
  createdAt: Date;
  updatedAt: Date;
}

const agentSchema = new Schema<IAgent>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    department: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    businessOwner: {
      type: String,
      trim: true,
      default: '',
    },
    isOrphan: {
      type: Boolean,
      default: false,
    },
    technicalOwner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    riskTier: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: true,
      default: 'Medium',
    },
    permissions: {
      type: String,
      enum: ['Read-Only', 'Read-Write'],
      required: true,
      default: 'Read-Only',
    },
    status: {
      type: String,
      enum: ['Draft', 'Testing', 'Live', 'Retired'],
      required: true,
      default: 'Draft',
    },
    mockApiKey: {
      type: String,
      required: true,
      default: () => generateMockApiKey('ag_live'),
    },
    evaluationScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

agentSchema.pre('validate', function (next) {
  const owner = typeof this.businessOwner === 'string' ? this.businessOwner.trim() : '';
  this.businessOwner = owner;
  this.isOrphan = owner.length === 0;
  if (this.status === 'Retired') {
    this.mockApiKey = 'REVOKED';
  }
  next();
});

agentSchema.index({ name: 'text', description: 'text', department: 'text' });
agentSchema.index({ status: 1, riskTier: 1 });

export const Agent = mongoose.model<IAgent>('Agent', agentSchema);
