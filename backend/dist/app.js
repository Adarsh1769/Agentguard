"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const routes_1 = __importDefault(require("./routes"));
const errorHandler_1 = require("./middleware/errorHandler");
function createApp() {
    const app = (0, express_1.default)();
    const allowedOrigins = env_1.env.corsOrigin
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    const isVercelOrigin = (origin) => {
        try {
            const { protocol, hostname } = new URL(origin);
            return protocol === 'https:' && hostname.endsWith('.vercel.app');
        }
        catch {
            return false;
        }
    };
    app.use((0, cors_1.default)({
        origin: (origin, callback) => {
            if (!origin ||
                allowedOrigins.includes('*') ||
                allowedOrigins.includes(origin) ||
                isVercelOrigin(origin)) {
                callback(null, true);
                return;
            }
            callback(null, false);
        },
        credentials: true,
    }));
    app.use(express_1.default.json({ limit: '1mb' }));
    app.use(express_1.default.urlencoded({ extended: true }));
    app.get('/', (_req, res) => {
        res.json({
            name: 'AgentGuard API',
            description: 'Enterprise AI Agent Governance & Lifecycle Control Plane',
            version: '1.0.0',
            health: '/api/health',
        });
    });
    app.use('/api', routes_1.default);
    app.use(errorHandler_1.notFoundHandler);
    app.use(errorHandler_1.errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map