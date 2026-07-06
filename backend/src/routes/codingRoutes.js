import express from 'express';
import {
  getCodingChallenges,
  submitCodingSolution,
  getCodingHistory,
} from '../controllers/codingController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/challenges', protect, getCodingChallenges);
router.post('/submit', protect, submitCodingSolution);
router.get('/history', protect, getCodingHistory);

export default router;
