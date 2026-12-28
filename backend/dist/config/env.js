"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.env = {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
    mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agentguard',
    jwtSecret: process.env.JWT_SECRET || 'agentguard-dev-secret-change-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
    geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
    geminiModel: (process.env.GEMINI_MODEL || 'gemini-4-hydrogen').trim(),
};
//# sourceMappingURL=env.js.map