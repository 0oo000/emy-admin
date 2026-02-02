"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.anyUser = exports.agentOrAdmin = exports.adminOnly = void 0;
exports.authenticate = authenticate;
exports.authorize = authorize;
exports.optionalAuthenticate = optionalAuthenticate;
exports.selfOrAdmin = selfOrAdmin;
const jwt_1 = require("../utils/jwt");
const types_1 = require("../types");
const logger_1 = require("../config/logger");
function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        const token = (0, jwt_1.extractTokenFromHeader)(authHeader);
        if (!token) {
            res.status(401).json({
                success: false,
                error: {
                    message: 'Access token is required',
                    code: 'MISSING_TOKEN'
                },
                timestamp: new Date().toISOString()
            });
            return;
        }
        const decoded = (0, jwt_1.verifyToken)(token);
        if (decoded.type !== 'access') {
            res.status(401).json({
                success: false,
                error: {
                    message: 'Invalid token type',
                    code: 'INVALID_TOKEN_TYPE'
                },
                timestamp: new Date().toISOString()
            });
            return;
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        logger_1.logger.warn('Authentication failed:', { error: error.message, ip: req.ip });
        res.status(401).json({
            success: false,
            error: {
                message: error.message,
                code: 'AUTHENTICATION_FAILED'
            },
            timestamp: new Date().toISOString()
        });
    }
}
function authorize(allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: {
                    message: 'Authentication required',
                    code: 'AUTHENTICATION_REQUIRED'
                },
                timestamp: new Date().toISOString()
            });
            return;
        }
        const userRole = req.user.role;
        if (!allowedRoles.includes(userRole)) {
            logger_1.logger.warn('Authorization failed:', {
                userId: req.user.userId,
                userRole,
                allowedRoles,
                ip: req.ip
            });
            res.status(403).json({
                success: false,
                error: {
                    message: 'Insufficient permissions',
                    code: 'INSUFFICIENT_PERMISSIONS'
                },
                timestamp: new Date().toISOString()
            });
            return;
        }
        next();
    };
}
function optionalAuthenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        const token = (0, jwt_1.extractTokenFromHeader)(authHeader);
        if (token) {
            const decoded = (0, jwt_1.verifyToken)(token);
            if (decoded.type === 'access') {
                req.user = decoded;
            }
        }
        next();
    }
    catch (error) {
        next();
    }
}
exports.adminOnly = authorize([types_1.UserRole.ADMIN]);
exports.agentOrAdmin = authorize([types_1.UserRole.AGENT, types_1.UserRole.ADMIN]);
exports.anyUser = authorize([types_1.UserRole.USER, types_1.UserRole.AGENT, types_1.UserRole.ADMIN]);
function selfOrAdmin(userIdParam = 'userId') {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: {
                    message: 'Authentication required',
                    code: 'AUTHENTICATION_REQUIRED'
                },
                timestamp: new Date().toISOString()
            });
            return;
        }
        const userRole = req.user.role;
        const requestedUserId = req.params[userIdParam];
        const currentUserId = req.user.userId;
        if (userRole === types_1.UserRole.ADMIN) {
            next();
            return;
        }
        if (currentUserId === requestedUserId) {
            next();
            return;
        }
        logger_1.logger.warn('Self or admin authorization failed:', {
            userId: currentUserId,
            requestedUserId,
            userRole,
            ip: req.ip
        });
        res.status(403).json({
            success: false,
            error: {
                message: 'You can only access your own resources',
                code: 'ACCESS_DENIED'
            },
            timestamp: new Date().toISOString()
        });
    };
}
//# sourceMappingURL=auth.js.map