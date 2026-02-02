"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const embyAccountController_1 = require("../controllers/embyAccountController");
const rateLimiter_1 = require("../middleware/rateLimiter");
const router = (0, express_1.Router)();
router.get('/test-connection', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.testEmbyConnection);
router.get('/stats', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.getAccountStats);
router.get('/', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.getAllAccounts);
router.get('/user/:userId', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.getAccountsByUserId);
router.get('/:accountId', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.getAccountById);
router.post('/', rateLimiter_1.rateLimitStrict, embyAccountController_1.EmbyAccountController.createAccount);
router.put('/:accountId', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.updateAccount);
router.post('/:accountId/suspend', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.suspendAccount);
router.post('/:accountId/activate', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.activateAccount);
router.post('/:accountId/extend', rateLimiter_1.rateLimitGeneral, embyAccountController_1.EmbyAccountController.extendAccountExpiration);
router.delete('/:accountId', rateLimiter_1.rateLimitStrict, embyAccountController_1.EmbyAccountController.deleteAccount);
exports.default = router;
//# sourceMappingURL=embyAccounts.js.map