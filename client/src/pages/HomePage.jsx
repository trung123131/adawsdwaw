import { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import RecipeFilter from '../components/RecipeFilter';
import IngredientSearch from '../components/IngredientSearch';
import RecipeCard from '../components/RecipeCard';
import Pagination from '../components/Pagination';

const HomePage = () => {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [maxTime, setMaxTime] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [page, setPage] = useState(1);

  const [recipes, setRecipes] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const debouncedKeyword = useDebounce(keyword, 400);
  const debouncedIngredients = useDebounce(selectedIngredients, 400);
  const { data: categories } = useFetch('/categories');

  useEffect(() => {
    setPage(1);
  }, [debouncedKeyword, category, difficulty, maxTime, debouncedIngredients]);

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        setLoading(true);
        if (debouncedIngredients.length > 0) {
          const res = await axiosClient.post('/recipes/search-by-ingredients', {
            ingredients: debouncedIngredients,
            page,
            limit: 9,
          });
          setRecipes(res.data.recipes);
          setTotalPages(res.data.pagination.totalPages);
        } else {
          const res = await axiosClient.get('/recipes', {
            params: {
              keyword: debouncedKeyword,
              category,
              difficulty,
              maxTime,
              page,
              limit: 9,
            },
          });
          setRecipes(res.data.recipes);
          setTotalPages(res.data.pagination.totalPages);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadRecipes();
  }, [debouncedKeyword, category, difficulty, maxTime, debouncedIngredients, page]);

  return (
    <div className="space-y-6">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-extrabold text-orange-600">Hôm nay nấu gì?</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Tìm công thức theo tên, lọc theo thời gian nấu hoặc nhập nguyên liệu sẵn có trong bếp
        </p>
      </div>

      <IngredientSearch
        selectedIngredients={selectedIngredients}
        onChangeIngredients={setSelectedIngredients}
        onClear={() => setSelectedIngredients([])}
      />

      {selectedIngredients.length === 0 && (
        <RecipeFilter
          keyword={keyword}
          onKeywordChange={setKeyword}
          category={category}
          onCategoryChange={setCategory}
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          maxTime={maxTime}
          onMaxTimeChange={setMaxTime}
          categories={categories}
        />
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">Đang tải danh sách công thức...</div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
          Không tìm thấy công thức phù hợp.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default HomePage;