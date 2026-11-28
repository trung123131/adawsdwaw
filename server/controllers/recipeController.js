import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';
import User from '../models/User.js';

export const getRecipes = async (req, res, next) => {
  try {
    const { keyword, category, difficulty, maxTime, page = 1, limit = 9 } = req.query;
    const filter = { status: 'approved' };

    if (keyword && keyword.trim()) {
      filter.title = { $regex: keyword.trim(), $options: 'i' };
    }
    if (category) {
      filter.categoryId = category;
    }
    if (difficulty) {
      filter.difficulty = difficulty;
    }
    if (maxTime) {
      filter.cookTime = { $lte: Number(maxTime) };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate('categoryId', 'name')
        .populate('authorId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Recipe.countDocuments(filter),
    ]);

    res.status(200).json({
      recipes,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const searchByIngredients = async (req, res, next) => {
  try {
    const { ingredients = [], page = 1, limit = 9 } = req.body;
    const normalizedInputs = ingredients
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (normalizedInputs.length === 0) {
      return res.status(400).json({ message: 'Vui lòng nhập ít nhất 1 nguyên liệu' });
    }

    const skip = (Number(page) - 1) * Number(limit);

    const pipeline = [
      {
        $match: {
          status: 'approved',
          'ingredients.normalizedName': { $in: normalizedInputs },
        },
      },
      {
        $addFields: {
          matchedIngredients: {
            $filter: {
              input: '$ingredients',
              as: 'ing',
              cond: { $in: ['$$ing.normalizedName', normalizedInputs] },
            },
          },
        },
      },
      {
        $addFields: {
          matchCount: { $size: '$matchedIngredients' },
          totalIngredients: { $size: '$ingredients' },
        },
      },
      { $sort: { matchCount: -1, avgRating: -1, createdAt: -1 } },
      {
        $lookup: {
          from: 'categories',
          localField: 'categoryId',
          foreignField: '_id',
          as: 'categoryId',
        },
      },
      { $unwind: { path: '$categoryId', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'users',
          localField: 'authorId',
          foreignField: '_id',
          as: 'authorId',
        },
      },
      { $unwind: { path: '$authorId', preserveNullAndEmptyArrays: true } },
      { $project: { 'authorId.password': 0, 'authorId.favorites': 0 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: Number(limit) }],
          totalCount: [{ $count: 'count' }],
        },
      },
    ];

    const [result] = await Recipe.aggregate(pipeline);
    const total = result.totalCount[0]?.count || 0;

    res.status(200).json({
      recipes: result.data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getRecipeById = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('categoryId', 'name')
      .populate('authorId', 'name email');

    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức' });
    }

    const isOwnerOrAdmin =
      req.user &&
      (req.user._id.toString() === recipe.authorId._id.toString() || req.user.role === 'admin');

    if (recipe.status !== 'approved' && !isOwnerOrAdmin) {
      return res.status(403).json({ message: 'Công thức này đang chờ duyệt' });
    }

    const reviews = await Review.find({ recipeId: recipe._id, isHidden: false })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ recipe, reviews });
  } catch (error) {
    next(error);
  }
};

export const getMyRecipes = async (req, res, next) => {
  try {
    const recipes = await Recipe.find({ authorId: req.user._id })
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(recipes);
  } catch (error) {
    next(error);
  }
};

export const createRecipe = async (req, res, next) => {
  try {
    const { title, description, categoryId, cookTime, difficulty, servings, ingredients, steps } =
      req.body;

    if (!title || !description || !categoryId || !cookTime) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin bắt buộc' });
    }

    const parsedIngredients =
      typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients;
    const parsedSteps = typeof steps === 'string' ? JSON.parse(steps) : steps;

    if (!Array.isArray(parsedIngredients) || parsedIngredients.length === 0) {
      return res.status(400).json({ message: 'Vui lòng thêm ít nhất 1 nguyên liệu' });
    }
    if (!Array.isArray(parsedSteps) || parsedSteps.length === 0) {
      return res.status(400).json({ message: 'Vui lòng thêm ít nhất 1 bước thực hiện' });
    }

    const formattedIngredients = parsedIngredients.map((item) => ({
      name: item.name.trim(),
      normalizedName: item.name.trim().toLowerCase(),
      quantity: Number(item.quantity),
      unit: item.unit.trim(),
    }));

    const formattedSteps = parsedSteps.map((step, index) => ({
      stepNumber: index + 1,
      instruction: step.instruction.trim(),
    }));

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '/uploads/default-food.jpg';

    const recipe = await Recipe.create({
      title,
      description,
      imageUrl,
      categoryId,
      authorId: req.user._id,
      cookTime: Number(cookTime),
      difficulty: difficulty || 'Dễ',
      servings: Number(servings) || 2,
      ingredients: formattedIngredients,
      steps: formattedSteps,
      status: req.user.role === 'admin' ? 'approved' : 'pending',
    });

    res.status(201).json(recipe);
  } catch (error) {
    next(error);
  }
};

export const updateRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức' });
    }

    // Kiểm tra quyền sở hữu ở API
    if (recipe.authorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn chỉ có thể chỉnh sửa công thức của chính mình' });
    }

    const { title, description, categoryId, cookTime, difficulty, servings, ingredients, steps } =
      req.body;

    if (title) recipe.title = title;
    if (description) recipe.description = description;
    if (categoryId) recipe.categoryId = categoryId;
    if (cookTime) recipe.cookTime = Number(cookTime);
    if (difficulty) recipe.difficulty = difficulty;
    if (servings) recipe.servings = Number(servings);
    if (req.file) recipe.imageUrl = `/uploads/${req.file.filename}`;

    if (ingredients) {
      const parsedIngredients =
        typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients;
      recipe.ingredients = parsedIngredients.map((item) => ({
        name: item.name.trim(),
        normalizedName: item.name.trim().toLowerCase(),
        quantity: Number(item.quantity),
        unit: item.unit.trim(),
      }));
    }

    if (steps) {
      const parsedSteps = typeof steps === 'string' ? JSON.parse(steps) : steps;
      recipe.steps = parsedSteps.map((step, index) => ({
        stepNumber: index + 1,
        instruction: step.instruction.trim(),
      }));
    }

    const updated = await recipe.save();
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: 'Không tìm thấy công thức' });
    }

    if (recipe.authorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn chỉ có thể xóa công thức của chính mình' });
    }

    await Review.deleteMany({ recipeId: recipe._id });
    await recipe.deleteOne();

    res.status(200).json({ message: 'Đã xóa công thức thành công' });
  } catch (error) {
    next(error);
  }
};

export const toggleFavorite = async (req, res, next) => {
  try {
    const recipeId = req.params.id;
    const user = await User.findById(req.user._id);

    const isFavorited = user.favorites.some((id) => id.toString() === recipeId);
    if (isFavorited) {
      user.favorites = user.favorites.filter((id) => id.toString() !== recipeId);
    } else {
      user.favorites.push(recipeId);
    }

    await user.save();
    res.status(200).json({
      isFavorited: !isFavorited,
      favorites: user.favorites,
    });
  } catch (error) {
    next(error);
  }
};