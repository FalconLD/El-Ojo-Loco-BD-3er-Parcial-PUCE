import express from 'express';
import {
  createLog,
  createLogsBatch,
  getLogs,
  getLogsStats,
  healthCheck,
} from '../controllers/logController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Info API en /api
router.get('/', (req, res) => {
  res.json({
    service: 'Sentinel-Recycle API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      createLog: 'POST /api/logs',
      createLogsBatch: 'POST /api/logs/batch',
      getLogs: 'GET /api/logs',
      getLogsStats: 'GET /api/logs/stats',
      analytics: 'GET /api/analytics/daily',
      alerts: 'GET /api/alerts',
      auth: 'POST /api/auth/login, POST /api/auth/register, GET /api/auth/me',
      recycling: 'POST /api/recycling, GET /api/recycling',
    },
  });
});

// Health check
router.get('/health', healthCheck);

// Logs (requieren autenticación)
router.get('/logs/stats', authenticate, getLogsStats);
router.get('/logs', authenticate, getLogs);

// Logs escritura
router.post('/logs', createLog);
router.post('/logs/batch', createLogsBatch);

export default router;
