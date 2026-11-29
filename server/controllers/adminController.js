import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import { recalculateRecipeRating } from './reviewController.js';

export const getAllRecipesForAdmin = async (req, res, next) => {
  try {
    const recipes = await Recipe.find()
      .populate('categoryId', 'name')
      .populate('authorId', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json(recipes);
  } catch (error) {
    next(error);
  }
};

export const updateRecipeStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái duyệt không hợp lệ' });
    }

    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!recipe) return res.status(404).json({ message: 'Không tìm thấy công thức' });

    res.status(200).json(recipe);
  } catch (error) {
    next(error);
  }
};

export const getAllReviewsForAdmin = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('userId', 'name email')
      .populate('recipeId', 'title')
      .sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (error) {
    next(error);
  }
};

export const toggleHideReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Không tìm thấy bình luận' });

    review.isHidden = !review.isHidden;
    await review.save();
    await recalculateRecipeRating(review.recipeId);

    res.status(200).json(review);
  } catch (error) {
    next(error);
  }
};

// Thống kê top món ăn được đánh giá cao nhất bằng Aggregation Pipeline
export const getTopRatedRecipes = async (req, res, next) => {
  try {
    const topRecipes = await Recipe.aggregate([
      { $match: { status: 'approved', reviewCount: { $gte: 1 } } },
      { $sort: { avgRating: -1, reviewCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'categories',
          localField: 'categoryId',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          title: 1,
          avgRating: 1,
          reviewCount: 1,
          categoryName: '$category.name',
        },
      },
    ]);

    res.status(200).json(topRecipes);
  } catch (error) {
    next(error);
  }
};