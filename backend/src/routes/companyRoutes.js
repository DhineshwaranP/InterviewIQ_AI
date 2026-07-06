import express from 'express';
import {
  getCompanyPrepData,
  saveCompanyPrep,
  removeCompanyPrep,
  getSavedCompanies,
} from '../controllers/companyController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/prep', protect, getCompanyPrepData);
router.post('/save', protect, saveCompanyPrep);
router.delete('/save', protect, removeCompanyPrep);
router.get('/saved', protect, getSavedCompanies);

export default router;
