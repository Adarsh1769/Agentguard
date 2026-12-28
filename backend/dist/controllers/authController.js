"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.me = me;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
async function register(req, res) {
    const { name, email, password, role } = req.body;
    const existing = await models_1.User.findOne({ email: email.toLowerCase() }).lean();
    if (existing) {
        throw new errorHandler_1.HttpError(409, 'An account with this email already exists.');
    }
    const hashedPassword = await bcryptjs_1.default.hash(password, 10);
    const user = await models_1.User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role ?? 'owner',
    });
    const token = (0, auth_1.signToken)(user);
    res.status(201).json({
        token,
        user: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        },
    });
}
async function login(req, res) {
    const { email, password } = req.body;
    const user = await models_1.User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
        throw new errorHandler_1.HttpError(401, 'Invalid email or password.');
    }
    const isMatch = await bcryptjs_1.default.compare(password, user.password);
    if (!isMatch) {
        throw new errorHandler_1.HttpError(401, 'Invalid email or password.');
    }
    const token = (0, auth_1.signToken)(user);
    res.json({
        token,
        user: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        },
    });
}
async function me(req, res) {
    if (!req.user) {
        throw new errorHandler_1.HttpError(401, 'Authentication required.');
    }
    const user = await models_1.User.findById(req.user.id).select('name email role createdAt').lean();
    if (!user) {
        throw new errorHandler_1.HttpError(404, 'User not found.');
    }
    res.json({
        user: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        },
    });
}
//# sourceMappingURL=authController.js.map