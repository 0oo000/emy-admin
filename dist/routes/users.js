"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const rateLimiter_1 = require("../middleware/rateLimiter");
const router = (0, express_1.Router)();
router.get('/me', auth_1.authenticate, authController_1.AuthController.getProfile);
router.put('/me', auth_1.authenticate, async (req, res) => {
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
    req.params.id = req.user.userId;
    await userController_1.UserController.updateUser(req, res);
});
router.get('/', auth_1.authenticate, auth_1.adminOnly, rateLimiter_1.rateLimitGeneral, userController_1.UserController.getUsers);
router.get('/:id', auth_1.authenticate, (0, auth_1.selfOrAdmin)('id'), userController_1.UserController.getUserById);
router.post('/', auth_1.authenticate, auth_1.adminOnly, userController_1.UserController.createUser);
router.put('/:id', auth_1.authenticate, (0, auth_1.selfOrAdmin)('id'), userController_1.UserController.updateUser);
router.delete('/:id', auth_1.authenticate, auth_1.adminOnly, userController_1.UserController.deleteUser);
exports.default = router;
//# sourceMappingURL=users.js.map