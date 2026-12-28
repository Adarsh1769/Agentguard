"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpError = void 0;
exports.notFoundHandler = notFoundHandler;
exports.errorHandler = errorHandler;
const mongoose_1 = __importDefault(require("mongoose"));
class HttpError extends Error {
    statusCode;
    details;
    constructor(statusCode, message, details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'HttpError';
    }
}
exports.HttpError = HttpError;
function notFoundHandler(req, res) {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}
function errorHandler(err, _req, res, _next) {
    if (err instanceof HttpError) {
        res.status(err.statusCode).json({
            message: err.message,
            ...(err.details !== undefined ? { details: err.details } : {}),
        });
        return;
    }
    if (err instanceof mongoose_1.default.Error.CastError) {
        res.status(400).json({ message: `Invalid identifier for field "${err.path}".` });
        return;
    }
    if (err instanceof mongoose_1.default.Error.ValidationError) {
        res.status(400).json({
            message: 'Database validation error.',
            errors: Object.values(err.errors).map((e) => ({
                path: e.path,
                message: e.message,
            })),
        });
        return;
    }
    if (typeof err === 'object' && err !== null && 'code' in err && err.code === 11000) {
        res.status(409).json({ message: 'A record with that unique value already exists.' });
        return;
    }
    const message = err instanceof Error ? err.message : 'Internal server error.';
    console.error('[error]', err);
    res.status(500).json({ message });
}
//# sourceMappingURL=errorHandler.js.map