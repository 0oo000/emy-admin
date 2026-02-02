"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/accounts', (req, res) => {
    res.json({ message: 'Get Emby accounts - to be implemented' });
});
router.post('/accounts', (req, res) => {
    res.json({ message: 'Create Emby account - to be implemented' });
});
router.get('/accounts/:id', (req, res) => {
    res.json({ message: 'Get Emby account details - to be implemented' });
});
router.put('/accounts/:id', (req, res) => {
    res.json({ message: 'Update Emby account - to be implemented' });
});
router.delete('/accounts/:id', (req, res) => {
    res.json({ message: 'Delete Emby account - to be implemented' });
});
exports.default = router;
//# sourceMappingURL=emby.js.map