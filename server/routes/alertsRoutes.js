import express from 'express';
import { getAlerts } from '../controllers/alertsController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/alerts', authenticate, getAlerts);

export default router;
