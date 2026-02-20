/**
 * @file presentation/routes/healthRoutes.ts
 * @description Health check and status endpoints
 */

import { Router } from 'express';
import { config } from '@core/config';

const router = Router();

/**
 * GET /health
 * Health check endpoint
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      application: config.server.appName,
      environment: config.server.nodeEnv,
      timestamp: new Date().toISOString(),
    },
  });
});

/**
 * GET /health/ready
 * Readiness check
 */
router.get('/ready', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ready',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
