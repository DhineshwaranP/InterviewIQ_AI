import express from 'express';
import { getCoachRoadmap } from '../controllers/coachController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/roadmap', protect, getCoachRoadmap);

export default router;
