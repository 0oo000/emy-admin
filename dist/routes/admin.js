"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/agents', (req, res) => {
    res.json({ message: 'Get agents list - to be implemented' });
});
router.post('/agents/:id/upgrade', (req, res) => {
    res.json({ message: 'Upgrade agent - to be implemented' });
});
router.post('/agents/:id/credit', (req, res) => {
    res.json({ message: 'Credit agent - to be implemented' });
});
router.post('/agents/:id/rebate-config', (req, res) => {
    res.json({ message: 'Configure agent rebate - to be implemented' });
});
router.get('/agents/reports', (req, res) => {
    res.json({ message: 'Agent reports - to be implemented' });
});
router.get('/wallet/accounts', (req, res) => {
    res.json({ message: 'Get wallet accounts - to be implemented' });
});
router.post('/wallet/:userId/credit', (req, res) => {
    res.json({ message: 'Admin credit wallet - to be implemented' });
});
router.post('/wallet/:userId/debit', (req, res) => {
    res.json({ message: 'Admin debit wallet - to be implemented' });
});
router.get('/wallet/transactions', (req, res) => {
    res.json({ message: 'Get all transactions - to be implemented' });
});
router.get('/wallet/recharges', (req, res) => {
    res.json({ message: 'Get all recharges - to be implemented' });
});
exports.default = router;
//# sourceMappingURL=admin.js.map