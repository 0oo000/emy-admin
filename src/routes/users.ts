import { Router } from 'express';
import { UserController } from '@/controllers/userController';
import { AuthController } from '@/controllers/authController';
import { authenticate, adminOnly, selfOrAdmin } from '@/middleware/auth';
import { rateLimitGeneral } from '@/middleware/rateLimiter';

const router = Router();

/**
 * @route GET /api/v1/users/me
 * @desc Get current user profile
 * @access Private
 */
router.get('/me', authenticate, AuthController.getProfile);

/**
 * @route PUT /api/v1/users/me
 * @desc Update current user profile
 * @access Private
 */
router.put('/me', authenticate, async (req, res) => {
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

  // Set the user ID from the token to prevent updating other users
  req.params.id = req.user.userId;
  await UserController.updateUser(req, res);
});

/**
 * @route GET /api/v1/users
 * @desc Get users list with pagination and filters
 * @access Private (Admin only)
 */
router.get('/', authenticate, adminOnly, rateLimitGeneral, UserController.getUsers);

/**
 * @route GET /api/v1/users/:id
 * @desc Get user by ID
 * @access Private (Self or Admin)
 */
router.get('/:id', authenticate, selfOrAdmin('id'), UserController.getUserById);

/**
 * @route POST /api/v1/users
 * @desc Create new user
 * @access Private (Admin only)
 */
router.post('/', authenticate, adminOnly, UserController.createUser);

/**
 * @route PUT /api/v1/users/:id
 * @desc Update user
 * @access Private (Self or Admin)
 */
router.put('/:id', authenticate, selfOrAdmin('id'), UserController.updateUser);

/**
 * @route DELETE /api/v1/users/:id
 * @desc Delete user (soft delete)
 * @access Private (Admin only)
 */
router.delete('/:id', authenticate, adminOnly, UserController.deleteUser);

export default router;
