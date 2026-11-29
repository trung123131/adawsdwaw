import express from 'express';
import {
  getRecipes,
  searchByIngredients,
  getRecipeById,
  getMyRecipes,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  toggleFavorite,
} from '../controllers/recipeController.js';
import { createReview } from '../controllers/reviewController.js';
import { protect, optionalAuth } from '../middlewares/authMiddleware.js';
import { uploadRecipeImage } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

router.get('/', getRecipes);
router.post('/search-by-ingredients', searchByIngredients);
router.get('/my-recipes', protect, getMyRecipes);
router.get('/:id', optionalAuth, getRecipeById);

router.post('/', protect, uploadRecipeImage.single('image'), createRecipe);
router.put('/:id', protect, uploadRecipeImage.single('image'), updateRecipe);
router.delete('/:id', protect, deleteRecipe);

router.patch('/:id/favorite', protect, toggleFavorite);
router.post('/:id/reviews', protect, createReview);

export default router;