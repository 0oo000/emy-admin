import { Router } from 'express';
import { EmbyAccountController } from '@/controllers/embyAccountController';
import { rateLimitGeneral, rateLimitStrict } from '@/middleware/rateLimiter';

const router = Router();

// Test Emby server connection
router.get('/test-connection', rateLimitGeneral, EmbyAccountController.testEmbyConnection);

// Get account statistics
router.get('/stats', rateLimitGeneral, EmbyAccountController.getAccountStats);

// Get all accounts with pagination
router.get('/', rateLimitGeneral, EmbyAccountController.getAllAccounts);

// Get accounts by user ID
router.get('/user/:userId', rateLimitGeneral, EmbyAccountController.getAccountsByUserId);

// Get account by ID
router.get('/:accountId', rateLimitGeneral, EmbyAccountController.getAccountById);

// Create new account
router.post('/', rateLimitStrict, EmbyAccountController.createAccount);

// Update account
router.put('/:accountId', rateLimitGeneral, EmbyAccountController.updateAccount);

// Suspend account
router.post('/:accountId/suspend', rateLimitGeneral, EmbyAccountController.suspendAccount);

// Activate account
router.post('/:accountId/activate', rateLimitGeneral, EmbyAccountController.activateAccount);

// Extend account expiration
router.post('/:accountId/extend', rateLimitGeneral, EmbyAccountController.extendAccountExpiration);

// Delete account
router.delete('/:accountId', rateLimitStrict, EmbyAccountController.deleteAccount);

export default router;
