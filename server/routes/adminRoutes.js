import express from 'express';
import {
  getAllRecipesForAdmin,
  updateRecipeStatus,
  getAllReviewsForAdmin,
  toggleHideReview,
  getTopRatedRecipes,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/recipes', getAllRecipesForAdmin);
router.patch('/recipes/:id/status', updateRecipeStatus);
router.get('/reviews', getAllReviewsForAdmin);
router.patch('/reviews/:id/hide', toggleHideReview);
router.get('/stats/top-recipes', getTopRatedRecipes);

export default router;