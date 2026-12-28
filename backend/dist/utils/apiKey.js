"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateMockApiKey = generateMockApiKey;
exports.maskApiKey = maskApiKey;
const crypto_1 = __importDefault(require("crypto"));
function generateMockApiKey(prefix = 'ag_live') {
    const token = crypto_1.default.randomBytes(16).toString('hex');
    return `${prefix}_${token}`;
}
function maskApiKey(key) {
    if (!key || key === 'REVOKED')
        return key;
    if (key.length <= 12)
        return '****';
    return `${key.slice(0, 8)}...${key.slice(-4)}`;
}
//# sourceMappingURL=apiKey.js.map