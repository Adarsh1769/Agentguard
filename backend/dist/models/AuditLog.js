"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLog = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const auditLogSchema = new mongoose_1.Schema({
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
}, {
    versionKey: false,
});
// Enforce append-only immutability on audit logs
const immutableError = new Error('AuditLog is append-only and cannot be modified or deleted.');
auditLogSchema.pre(['updateOne', 'updateMany', 'findOneAndUpdate', 'deleteOne', 'deleteMany', 'findOneAndDelete'], function (next) {
    next(immutableError);
});
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ actionType: 1, decision: 1 });
exports.AuditLog = mongoose_1.default.model('AuditLog', auditLogSchema);
//# sourceMappingURL=AuditLog.js.map