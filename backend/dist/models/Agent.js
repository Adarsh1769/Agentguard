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
exports.Agent = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const apiKey_1 = require("../utils/apiKey");
const agentSchema = new mongoose_1.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId,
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
        default: () => (0, apiKey_1.generateMockApiKey)('ag_live'),
    },
    evaluationScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
    },
}, {
    timestamps: true,
    versionKey: false,
});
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
exports.Agent = mongoose_1.default.model('Agent', agentSchema);
//# sourceMappingURL=Agent.js.map