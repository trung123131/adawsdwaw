import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useFetch } from '../hooks/useFetch';
import DynamicIngredientForm from '../components/DynamicIngredientForm';
import DynamicStepForm from '../components/DynamicStepForm';

const RecipeFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { data: categories } = useFetch('/categories');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [cookTime, setCookTime] = useState(20);
  const [difficulty, setDifficulty] = useState('Dễ');
  const [servings, setServings] = useState(2);
  const [imageFile, setImageFile] = useState(null);
  const [ingredients, setIngredients] = useState([{ id: 1, name: '', quantity: '', unit: '' }]);
  const [steps, setSteps] = useState([{ id: 1, instruction: '' }]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const loadRecipe = async () => {
      try {
        const res = await axiosClient.get(`/recipes/${id}`);
        const r = res.data.recipe;
        setTitle(r.title);
        setDescription(r.description);
        setCategoryId(r.categoryId?._id || '');
        setCookTime(r.cookTime);
        setDifficulty(r.difficulty);
        setServings(r.servings || 2);
        setIngredients(r.ingredients);
        setSteps(r.steps);
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể tải dữ liệu sửa');
        navigate('/');
      }
    };
    loadRecipe();
  }, [id, isEdit, navigate]);

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Vui lòng nhập tên món ăn';
    if (!description.trim()) errs.description = 'Vui lòng nhập mô tả món ăn';
    if (!categoryId) errs.categoryId = 'Vui lòng chọn loại món';
    if (Number(cookTime) <= 0) errs.cookTime = 'Thời gian nấu phải lớn hơn 0';
    if (ingredients.some((i) => !i.name.trim() || !i.quantity || !i.unit.trim())) {
      errs.ingredients = 'Vui lòng điền đủ tên, số lượng và đơn vị cho tất cả nguyên liệu';
    }
    if (steps.some((s) => !s.instruction.trim())) {
      errs.steps = 'Vui lòng nhập nội dung cho tất cả các bước';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('categoryId', categoryId);
      formData.append('cookTime', cookTime);
      formData.append('difficulty', difficulty);
      formData.append('servings', servings);
      formData.append('ingredients', JSON.stringify(ingredients));
      formData.append('steps', JSON.stringify(steps));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (isEdit) {
        await axiosClient.put(`/recipes/${id}`, formData);
        navigate(`/recipes/${id}`);
      } else {
        await axiosClient.post('/recipes', formData);
        alert('Đăng công thức thành công! Công thức của thành viên sẽ hiển thị sau khi Admin duyệt.');
        navigate('/favorites');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu công thức');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
      <h1 className="text-2xl font-bold mb-6">
        {isEdit ? 'Chỉnh sửa công thức' : 'Chia sẻ công thức mới'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="recipe-title" className="block text-sm font-semibold mb-1">
            Tên món ăn *
          </label>
          <input
            id="recipe-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="recipe-desc" className="block text-sm font-semibold mb-1">
            Mô tả ngắn *
          </label>
          <textarea
            id="recipe-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="recipe-cat" className="block text-sm font-semibold mb-1">
              Loại món *
            </label>
            <select
              id="recipe-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
            >
              <option value="">-- Chọn loại --</option>
              {(categories || []).map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId}</p>}
          </div>

          <div>
            <label htmlFor="recipe-time" className="block text-sm font-semibold mb-1">
              Thời gian (phút) *
            </label>
            <input
              id="recipe-time"
              type="number"
              min="1"
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
            />
            {errors.cookTime && <p className="text-xs text-red-500 mt-1">{errors.cookTime}</p>}
          </div>

          <div>
            <label htmlFor="recipe-diff" className="block text-sm font-semibold mb-1">
              Độ khó
            </label>
            <select
              id="recipe-diff"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
            >
              <option value="Dễ">Dễ</option>
              <option value="Trung bình">Trung bình</option>
              <option value="Khó">Khó</option>
            </select>
          </div>

          <div>
            <label htmlFor="recipe-servings" className="block text-sm font-semibold mb-1">
              Khẩu phần (người)
            </label>
            <input
              id="recipe-servings"
              type="number"
              min="1"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
            />
          </div>
        </div>

        <div>
          <label htmlFor="recipe-img" className="block text-sm font-semibold mb-1">
            Ảnh thành phẩm (JPG, PNG, WEBP tối đa 5MB)
          </label>
          <input
            id="recipe-img"
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={(e) => setImageFile(e.target.files[0])}
            className="text-sm"
          />
        </div>

        <DynamicIngredientForm ingredients={ingredients} onChange={setIngredients} />
        {errors.ingredients && <p className="text-xs text-red-500">{errors.ingredients}</p>}

        <DynamicStepForm steps={steps} onChange={setSteps} />
        {errors.steps && <p className="text-xs text-red-500">{errors.steps}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 bg-orange-600 text-white font-semibold rounded-xl hover:bg-orange-700 disabled:opacity-50"
        >
          {submitting ? 'Đang lưu...' : isEdit ? 'Cập nhật công thức' : 'Đăng công thức'}
        </button>
      </form>
    </div>
  );
};

export default RecipeFormPage;