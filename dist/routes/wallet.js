"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/me', (req, res) => {
    res.json({ message: 'Get wallet info - to be implemented' });
});
router.get('/me/transactions', (req, res) => {
    res.json({ message: 'Get wallet transactions - to be implemented' });
});
router.post('/recharges', (req, res) => {
    res.json({ message: 'Create recharge order - to be implemented' });
});
router.get('/recharges/:id', (req, res) => {
    res.json({ message: 'Get recharge order - to be implemented' });
});
router.post('/recharges/:id/cancel', (req, res) => {
    res.json({ message: 'Cancel recharge order - to be implemented' });
});
exports.default = router;
//# sourceMappingURL=wallet.js.map