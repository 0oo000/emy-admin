"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/me/dashboard', (req, res) => {
    res.json({ message: 'Agent dashboard - to be implemented' });
});
router.get('/me/users', (req, res) => {
    res.json({ message: 'Agent users list - to be implemented' });
});
router.post('/me/users', (req, res) => {
    res.json({ message: 'Create agent user - to be implemented' });
});
router.post('/me/orders', (req, res) => {
    res.json({ message: 'Create agent order - to be implemented' });
});
router.get('/me/commissions', (req, res) => {
    res.json({ message: 'Agent commissions - to be implemented' });
});
router.get('/me/invitations', (req, res) => {
    res.json({ message: 'Agent invitations - to be implemented' });
});
router.get('/me/reports', (req, res) => {
    res.json({ message: 'Agent reports - to be implemented' });
});
exports.default = router;
//# sourceMappingURL=agents.js.map