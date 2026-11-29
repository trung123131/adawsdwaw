import express from 'express';
import { getMealPlan, saveMealPlan } from '../controllers/mealPlanController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getMealPlan);
router.put('/', protect, saveMealPlan);

export default router;