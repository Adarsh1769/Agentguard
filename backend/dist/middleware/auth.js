"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signToken = signToken;
exports.authenticate = authenticate;
exports.requireRole = requireRole;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const models_1 = require("../models");
function signToken(user) {
    const payload = {
        sub: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
    };
    return jsonwebtoken_1.default.sign(payload, env_1.env.jwtSecret, {
        expiresIn: env_1.env.jwtExpiresIn,
    });
}
async function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ message: 'Authentication token required.' });
            return;
        }
        const token = authHeader.slice(7).trim();
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.jwtSecret);
        const user = await models_1.User.findById(decoded.sub).select('name email role').lean();
        if (!user) {
            res.status(401).json({ message: 'Invalid authentication token.' });
            return;
        }
        req.user = {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
        };
        next();
    }
    catch {
        res.status(401).json({ message: 'Invalid or expired authentication token.' });
    }
}
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ message: 'Authentication required.' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                message: `Forbidden: requires role ${roles.join(' or ')}.`,
            });
            return;
        }
        next();
    };
}
//# sourceMappingURL=auth.js.map