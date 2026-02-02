import { Router } from 'express';

const router = Router();

// Emby account management routes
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

export default router;
