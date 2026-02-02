"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimitLenient = exports.rateLimitVeryStrict = exports.rateLimitStrict = exports.rateLimitGeneral = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
exports.rateLimitGeneral = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later',
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: {
                message: 'Too many requests from this IP, please try again later',
                code: 'RATE_LIMIT_EXCEEDED'
            },
            timestamp: new Date().toISOString()
        });
    }
});
exports.rateLimitStrict = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many attempts from this IP, please try again later',
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: {
                message: 'Too many attempts from this IP, please try again later',
                code: 'RATE_LIMIT_EXCEEDED'
            },
            timestamp: new Date().toISOString()
        });
    }
});
exports.rateLimitVeryStrict = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: 'Too many attempts from this IP, please try again in an hour',
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: {
                message: 'Too many attempts from this IP, please try again in an hour',
                code: 'RATE_LIMIT_EXCEEDED'
            },
            timestamp: new Date().toISOString()
        });
    }
});
exports.rateLimitLenient = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: 'Too many requests from this IP, please try again later',
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: {
                message: 'Too many requests from this IP, please try again later',
                code: 'RATE_LIMIT_EXCEEDED'
            },
            timestamp: new Date().toISOString()
        });
    }
});
//# sourceMappingURL=rateLimiter.js.map