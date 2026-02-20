/**
 * @file presentation/routes/authRoutes.ts
 * @description Authentication endpoint routes
 */

import { Router } from 'express';
import { authenticationController } from '@presentation/controllers/AuthenticationController';
import { authenticateRequest, requireAuth } from '@presentation/middleware/AuthenticationMiddleware';

const router = Router();

/**
 * POST /auth/register
 * Register a new user
 */
router.post('/register', (req, res, next) => {
  authenticationController.register(req, res).catch(next);
});

/**
 * POST /auth/login
 * Login user
 */
router.post('/login', (req, res, next) => {
  authenticationController.login(req, res).catch(next);
});

/**
 * POST /auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', (req, res, next) => {
  authenticationController.refreshToken(req, res).catch(next);
});

/**
 * POST /auth/logout
 * Logout user
 */
router.post('/logout', (req, res, next) => {
  authenticationController.logout(req, res).catch(next);
});

/**
 * GET /auth/me
 * Get current authenticated user
 */
router.get('/me', authenticateRequest, requireAuth, (req, res, next) => {
  authenticationController.getCurrentUser(req, res).catch(next);
});

export default router;
