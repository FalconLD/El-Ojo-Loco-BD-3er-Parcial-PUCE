import express from 'express';
import { registerRecycling, getMyRecords } from '../controllers/recyclingController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.post('/', authenticate, registerRecycling);
router.get('/', authenticate, getMyRecords);
export default router;
