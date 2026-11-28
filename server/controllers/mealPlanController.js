import MealPlan from '../models/MealPlan.js';

export const getMealPlan = async (req, res, next) => {
  try {
    const mealPlan = await MealPlan.findOne({ userId: req.user._id });
    res.status(200).json(mealPlan ? mealPlan.schedule : {});
  } catch (error) {
    next(error);
  }
};

export const saveMealPlan = async (req, res, next) => {
  try {
    const { schedule } = req.body;
    const mealPlan = await MealPlan.findOneAndUpdate(
      { userId: req.user._id },
      { schedule },
      { new: true, upsert: true }
    );
    res.status(200).json(mealPlan.schedule);
  } catch (error) {
    next(error);
  }
};