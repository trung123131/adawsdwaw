import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Recipe from '../models/Recipe.js';

export const recalculateRecipeRating = async (recipeId) => {
  const objectId = new mongoose.Types.ObjectId(recipeId);
  const stats = await Review.aggregate([
    { $match: { recipeId: objectId, isHidden: false } },
    {
      $group: {
        _id: '$recipeId',
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Recipe.findByIdAndUpdate(recipeId, {
      avgRating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].reviewCount,
    });
  } else {
    await Recipe.findByIdAndUpdate(recipeId, {
      avgRating: 0,
      reviewCount: 0,
    });
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { id: recipeId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5 || !comment || !comment.trim()) {
      return res.status(400).json({ message: 'Vui lòng chọn số sao (1-5) và nhập bình luận' });
    }

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức' });
    }

    // Chặn đánh giá lần 2 của cùng người
    const existing = await Review.findOne({ recipeId, userId: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'Bạn đã đánh giá công thức này rồi' });
    }

    const review = await Review.create({
      recipeId,
      userId: req.user._id,
      rating: Number(rating),
      comment: comment.trim(),
    });

    await recalculateRecipeRating(recipeId);

    const populatedReview = await review.populate('userId', 'name');
    res.status(201).json(populatedReview);
  } catch (error) {
    next(error);
  }
};