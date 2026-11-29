import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, Users, Heart, Edit, Trash2, Star } from 'lucide-react';
import axiosClient, { API_BASE_URL } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import ReviewForm from '../components/ReviewForm';
import ReviewList from '../components/ReviewList';

const RecipeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateFavorites } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [targetServings, setTargetServings] = useState(2);
  const [loading, setLoading] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get(`/recipes/${id}`);
        setRecipe(res.data.recipe);
        setReviews(res.data.reviews);
        setTargetServings(res.data.recipe.servings || 2);
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể tải công thức');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id, navigate]);

  // Tính lại định lượng nguyên liệu theo số khẩu phần bằng useMemo
  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    const baseServings = recipe.servings || 1;
    const ratio = targetServings / baseServings;
    return recipe.ingredients.map((ing) => ({
      ...ing,
      scaledQuantity: Math.round(ing.quantity * ratio * 100) / 100,
    }));
  }, [recipe, targetServings]);

  const isFavorited = user?.favorites?.some(
    (fav) => (typeof fav === 'string' ? fav : fav._id) === id
  );

  const isOwnerOrAdmin =
    user && recipe && (user._id === recipe.authorId?._id || user.role === 'admin');

  const handleToggleFavorite = async () => {
    if (!user) return navigate('/login');
    const res = await axiosClient.patch(`/recipes/${id}/favorite`);
    updateFavorites(res.data.favorites);
  };

  const handleDelete = async () => {
    if (!window.confirm('Bạn chắc chắn muốn xóa công thức này?')) return;
    await axiosClient.delete(`/recipes/${id}`);
    navigate('/');
  };

  const handleAddReview = async (payload) => {
    try {
      setSubmittingReview(true);
      setReviewError('');
      const res = await axiosClient.post(`/recipes/${id}/reviews`, payload);
      setReviews((prev) => [res.data, ...prev]);
      const refreshed = await axiosClient.get(`/recipes/${id}`);
      setRecipe(refreshed.data.recipe);
      return true;
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Lỗi gửi đánh giá');
      return false;
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="text-center py-12">Đang tải chi tiết công thức...</div>;
  if (!recipe) return null;

  const imageSrc = recipe.imageUrl?.startsWith('http')
    ? recipe.imageUrl
    : `${API_BASE_URL}${recipe.imageUrl}`;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm">
        <img
          src={imageSrc}
          alt={recipe.title}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800';
          }}
          className="w-full h-72 object-cover"
        />

        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                {recipe.categoryId?.name} • {recipe.difficulty}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{recipe.title}</h1>
              <p className="text-sm text-gray-500 mt-1">
                Đăng bởi <strong className="text-gray-800 dark:text-gray-200">{recipe.authorId?.name}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleToggleFavorite}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border ${
                  isFavorited
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'border-gray-300 dark:border-gray-700'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                {isFavorited ? 'Đã lưu' : 'Yêu thích'}
              </button>

              {isOwnerOrAdmin && (
                <>
                  <Link
                    to={`/recipes/${id}/edit`}
                    className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm"
                  >
                    <Edit className="w-4 h-4" /> Sửa
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-1 px-3 py-2 bg-red-600 text-white rounded-lg text-sm"
                  >
                    <Trash2 className="w-4 h-4" /> Xóa
                  </button>
                </>
              )}
            </div>
          </div>

          <p className="text-gray-700 dark:text-gray-300">{recipe.description}</p>

          <div className="flex flex-wrap gap-6 py-3 border-y border-gray-100 dark:border-gray-800 text-sm">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-orange-600" /> Thời gian nấu: <strong>{recipe.cookTime} phút</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />
              <strong>{recipe.avgRating}</strong> ({recipe.reviewCount} lượt đánh giá)
            </span>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-orange-600" />
              <span>Khẩu phần:</span>
              <button
                type="button"
                onClick={() => setTargetServings((s) => Math.max(1, s - 1))}
                className="w-6 h-6 rounded bg-gray-200 dark:bg-gray-800 font-bold"
              >
                -
              </button>
              <strong>{targetServings} người</strong>
              <button
                type="button"
                onClick={() => setTargetServings((s) => s + 1)}
                className="w-6 h-6 rounded bg-gray-200 dark:bg-gray-800 font-bold"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="md:col-span-1 bg-orange-50/60 dark:bg-gray-800/50 p-4 rounded-xl">
              <h2 className="font-bold text-lg mb-3 text-orange-700 dark:text-orange-400">Nguyên liệu</h2>
              <ul className="space-y-2 text-sm">
                {scaledIngredients.map((ing, idx) => (
                  <li key={idx} className="flex justify-between border-b border-orange-100 dark:border-gray-700 pb-1">
                    <span>{ing.name}</span>
                    <strong>
                      {ing.scaledQuantity} {ing.unit}
                    </strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-4">
              <h2 className="font-bold text-lg">Các bước thực hiện</h2>
              <ol className="space-y-3">
                {recipe.steps.map((step) => (
                  <li key={step.stepNumber} className="flex gap-3 text-sm">
                    <span className="w-7 h-7 shrink-0 rounded-full bg-orange-600 text-white font-bold flex items-center justify-center">
                      {step.stepNumber}
                    </span>
                    <p className="pt-1 leading-relaxed">{step.instruction}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Đánh giá & Bình luận */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Đánh giá từ cộng đồng</h2>
        {reviewError && (
          <div className="p-3 bg-red-100 text-red-700 text-sm rounded-lg">{reviewError}</div>
        )}
        {user ? (
          <ReviewForm onSubmit={handleAddReview} submitting={submittingReview} />
        ) : (
          <p className="text-sm text-gray-500">
            Vui lòng <Link to="/login" className="text-orange-600 underline">đăng nhập</Link> để đánh giá món này.
          </p>
        )}
        <ReviewList reviews={reviews} />
      </section>
    </div>
  );
};

export default RecipeDetailPage;