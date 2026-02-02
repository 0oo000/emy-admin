"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.post('/', (req, res) => {
    res.json({ message: 'Create order - to be implemented' });
});
router.get('/:id', (req, res) => {
    res.json({ message: 'Get order details - to be implemented' });
});
router.post('/:id/pay-with-balance', (req, res) => {
    res.json({ message: 'Pay with balance - to be implemented' });
});
router.post('/:id/pay', (req, res) => {
    res.json({ message: 'Pay with third party - to be implemented' });
});
exports.default = router;
//# sourceMappingURL=orders.js.map