import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import RecipeCard from '../components/RecipeCard';

const FavoritesPage = () => {
  const { user } = useAuth();
  const [myRecipes, setMyRecipes] = useState([]);

  useEffect(() => {
    const loadMyRecipes = async () => {
      const res = await axiosClient.get('/recipes/my-recipes');
      setMyRecipes(res.data);
    };
    loadMyRecipes();
  }, []);

  const favoriteList = (user?.favorites || []).filter((item) => typeof item === 'object');

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Công thức của tôi ({myRecipes.length})</h2>
        {myRecipes.length === 0 ? (
          <p className="text-sm text-gray-500">Bạn chưa đăng công thức nào.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {myRecipes.map((rec) => (
              <div
                key={rec._id}
                className="p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col justify-between gap-3"
              >
                <div>
                  <span
                    className={`inline-block text-xs px-2 py-0.5 rounded font-medium mb-1 ${
                      rec.status === 'approved'
                        ? 'bg-green-100 text-green-700'
                        : rec.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {rec.status === 'approved'
                      ? 'Đã duyệt'
                      : rec.status === 'rejected'
                      ? 'Từ chối'
                      : 'Chờ duyệt'}
                  </span>
                  <h3 className="font-bold">{rec.title}</h3>
                </div>
                <div className="flex gap-3 text-sm">
                  <Link to={`/recipes/${rec._id}`} className="text-orange-600 hover:underline">
                    Xem chi tiết
                  </Link>
                  <Link to={`/recipes/${rec._id}/edit`} className="text-blue-600 hover:underline">
                    Chỉnh sửa
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Món ăn đã lưu yêu thích ({favoriteList.length})</h2>
        {favoriteList.length === 0 ? (
          <p className="text-sm text-gray-500">Bạn chưa lưu món yêu thích nào.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteList.map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default FavoritesPage;