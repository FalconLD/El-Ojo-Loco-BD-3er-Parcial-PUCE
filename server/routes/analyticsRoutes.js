import express from 'express';
import { getDailyStats, runDailyEtl } from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/analytics/daily', authenticate, getDailyStats);
router.post('/etl/daily', authenticate, runDailyEtl);

export default router;
