"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const router = (0, express_1.Router)();
router.post('/register', rateLimiter_1.rateLimitStrict, authController_1.AuthController.register);
router.post('/login', rateLimiter_1.rateLimitStrict, authController_1.AuthController.login);
router.post('/refresh', authController_1.AuthController.refreshToken);
router.get('/profile', auth_1.authenticate, authController_1.AuthController.getProfile);
router.post('/logout', auth_1.authenticate, authController_1.AuthController.logout);
exports.default = router;
//# sourceMappingURL=auth.js.map