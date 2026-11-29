import { Link } from 'react-router-dom';
import { Clock, Star, ChefHat } from 'lucide-react';
import { API_BASE_URL } from '../api/axiosClient';

const RecipeCard = ({ recipe }) => {
  const imageSrc = recipe.imageUrl?.startsWith('http')
    ? recipe.imageUrl
    : `${API_BASE_URL}${recipe.imageUrl}`;

  return (
    <article className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col hover:shadow-md transition">
      <div className="relative h-48 bg-gray-200 dark:bg-gray-800">
        <img
          src={imageSrc}
          alt={recipe.title}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600';
          }}
          className="w-full h-full object-cover"
        />
        {recipe.matchCount !== undefined && (
          <span className="absolute top-2 left-2 bg-green-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            Khớp {recipe.matchCount}/{recipe.totalIngredients} nguyên liệu
          </span>
        )}
        <span className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
          {recipe.difficulty}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-medium text-orange-600">
            {recipe.categoryId?.name || 'Món ngon'}
          </span>
          <Link to={`/recipes/${recipe._id}`}>
            <h3 className="text-lg font-bold mt-1 hover:text-orange-600 line-clamp-1">
              {recipe.title}
            </h3>
          </Link>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
            {recipe.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-orange-500" /> {recipe.cookTime} phút
          </span>
          <span className="flex items-center gap-1 font-semibold text-yellow-500">
            <Star className="w-4 h-4 fill-yellow-400" /> {recipe.avgRating || 0} ({recipe.reviewCount || 0})
          </span>
          <span className="flex items-center gap-1 truncate max-w-[100px]">
            <ChefHat className="w-4 h-4" /> {recipe.authorId?.name || 'Ẩn danh'}
          </span>
        </div>
      </div>
    </article>
  );
};

export default RecipeCard;