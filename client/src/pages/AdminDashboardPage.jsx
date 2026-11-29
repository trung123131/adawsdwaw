import { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

const AdminDashboardPage = () => {
  const [recipes, setRecipes] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [topRecipes, setTopRecipes] = useState([]);
  const [newCategory, setNewCategory] = useState('');

  const loadAdminData = async () => {
    const [recRes, revRes, catRes, topRes] = await Promise.all([
      axiosClient.get('/admin/recipes'),
      axiosClient.get('/admin/reviews'),
      axiosClient.get('/categories'),
      axiosClient.get('/admin/stats/top-recipes'),
    ]);
    setRecipes(recRes.data);
    setReviews(revRes.data);
    setCategories(catRes.data);
    setTopRecipes(topRes.data);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleStatusChange = async (id, status) => {
    await axiosClient.patch(`/admin/recipes/${id}/status`, { status });
    loadAdminData();
  };

  const handleToggleHideReview = async (id) => {
    await axiosClient.patch(`/admin/reviews/${id}/hide`);
    loadAdminData();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    await axiosClient.post('/categories', { name: newCategory });
    setNewCategory('');
    loadAdminData();
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Xóa loại món này?')) return;
    await axiosClient.delete(`/categories/${id}`);
    loadAdminData();
  };

  return (
    <div className="space-y-8">
      {/* 1. Thống kê món được đánh giá cao nhất (Aggregation Pipeline) */}
      <section className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-bold mb-3">Top món ăn được đánh giá cao nhất</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {topRecipes.map((item, idx) => (
            <div key={item._id} className="p-4 rounded-lg bg-orange-50 dark:bg-gray-800">
              <span className="text-xs font-bold text-orange-600">Hạng #{idx + 1}</span>
              <h3 className="font-bold mt-1">{item.title}</h3>
              <p className="text-xs text-gray-500 mt-1">
                {item.avgRating} sao ({item.reviewCount} đánh giá) • {item.categoryName}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Duyệt công thức mới */}
      <section className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 space-y-3">
        <h2 className="text-lg font-bold">Kiểm duyệt công thức ({recipes.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100 dark:bg-gray-800">
              <tr>
                <th className="p-2.5">Tên món</th>
                <th className="p-2.5">Tác giả</th>
                <th className="p-2.5">Trạng thái</th>
                <th className="p-2.5">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {recipes.map((rec) => (
                <tr key={rec._id}>
                  <td className="p-2.5 font-medium">{rec.title}</td>
                  <td className="p-2.5">{rec.authorId?.name}</td>
                  <td className="p-2.5">{rec.status}</td>
                  <td className="p-2.5 flex gap-2">
                    <button
                      onClick={() => handleStatusChange(rec._id, 'approved')}
                      className="px-2.5 py-1 bg-green-600 text-white rounded text-xs"
                    >
                      Duyệt
                    </button>
                    <button
                      onClick={() => handleStatusChange(rec._id, 'rejected')}
                      className="px-2.5 py-1 bg-red-600 text-white rounded text-xs"
                    >
                      Từ chối
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Quản lý loại món & Ẩn bình luận vi phạm */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 space-y-4">
          <h2 className="text-lg font-bold">Quản lý loại món</h2>
          <form onSubmit={handleCreateCategory} className="flex gap-2">
            <input
              type="text"
              placeholder="Tên loại món mới..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
            />
            <button type="submit" className="px-4 py-1.5 bg-orange-600 text-white text-sm rounded-lg">
              Thêm
            </button>
          </form>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
            {categories.map((cat) => (
              <li key={cat._id} className="py-2 flex justify-between items-center">
                <span>{cat.name}</span>
                <button
                  onClick={() => handleDeleteCategory(cat._id)}
                  className="text-xs text-red-500 hover:underline"
                >
                  Xóa
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 space-y-3">
          <h2 className="text-lg font-bold">Kiểm duyệt bình luận</h2>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800 text-sm max-h-72 overflow-y-auto">
            {reviews.map((rev) => (
              <li key={rev._id} className="py-2.5 flex justify-between items-start gap-2">
                <div>
                  <p className={rev.isHidden ? 'line-through text-gray-400' : ''}>{rev.comment}</p>
                  <span className="text-xs text-gray-500">
                    {rev.userId?.name} • Món: {rev.recipeId?.title}
                  </span>
                </div>
                <button
                  onClick={() => handleToggleHideReview(rev._id)}
                  className="px-2.5 py-1 text-xs rounded border border-gray-300 dark:border-gray-700 shrink-0"
                >
                  {rev.isHidden ? 'Hiện lại' : 'Ẩn bình luận'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboardPage;