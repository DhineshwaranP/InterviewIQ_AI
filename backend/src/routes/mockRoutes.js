import express from 'express';
import {
  startMockSession,
  submitQuestionAnswer,
  completeMockSession,
  getMockHistory,
  getSessionDetails,
} from '../controllers/mockController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/start', protect, startMockSession);
router.post('/submit', protect, submitQuestionAnswer);
router.post('/complete', protect, completeMockSession);
router.get('/history', protect, getMockHistory);
router.get('/:id', protect, getSessionDetails);

export default router;
