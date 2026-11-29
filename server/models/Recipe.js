import mongoose from 'mongoose';

const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  normalizedName: { type: String, required: true, lowercase: true, trim: true },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true, trim: true },
});

const stepSchema = new mongoose.Schema({
  stepNumber: { type: Number, required: true },
  instruction: { type: String, required: true, trim: true },
});

const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Tên món ăn là bắt buộc'], trim: true },
    description: { type: String, required: [true, 'Mô tả món ăn là bắt buộc'] },
    imageUrl: { type: String, default: '/uploads/default-food.jpg' },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cookTime: { type: Number, required: true, min: 1 },
    difficulty: { type: String, enum: ['Dễ', 'Trung bình', 'Khó'], default: 'Dễ' },
    servings: { type: Number, default: 2, min: 1 },
    ingredients: {
      type: [ingredientSchema],
      validate: [(val) => val.length > 0, 'Phải có ít nhất 1 nguyên liệu'],
    },
    steps: {
      type: [stepSchema],
      validate: [(val) => val.length > 0, 'Phải có ít nhất 1 bước thực hiện'],
    },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Recipe', recipeSchema);