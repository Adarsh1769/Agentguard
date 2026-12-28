"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authRoutes_1 = __importDefault(require("./authRoutes"));
const agentRoutes_1 = __importDefault(require("./agentRoutes"));
const simulatorRoutes_1 = __importDefault(require("./simulatorRoutes"));
const approvalRoutes_1 = __importDefault(require("./approvalRoutes"));
const policyRoutes_1 = __importDefault(require("./policyRoutes"));
const analyticsRoutes_1 = __importDefault(require("./analyticsRoutes"));
const auditRoutes_1 = __importDefault(require("./auditRoutes"));
const router = (0, express_1.Router)();
router.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'agentguard-api',
        timestamp: new Date().toISOString(),
    });
});
router.use('/auth', authRoutes_1.default);
router.use('/agents', agentRoutes_1.default);
router.use('/simulator', simulatorRoutes_1.default);
router.use('/approvals', approvalRoutes_1.default);
router.use('/policies', policyRoutes_1.default);
router.use('/analytics', analyticsRoutes_1.default);
router.use('/audit-logs', auditRoutes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map