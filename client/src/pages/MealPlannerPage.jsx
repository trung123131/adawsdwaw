import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, Save, RotateCcw } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import {
  fetchMealPlan,
  persistMealPlan,
  setMealSlot,
  removeMealSlot,
  clearMealPlan,
  selectShoppingList,
} from '../store/mealPlanSlice';
import WeeklyMealGrid from '../components/WeeklyMealGrid';
import ShoppingListModal from '../components/ShoppingListModal';

const MealPlannerPage = () => {
  const dispatch = useDispatch();
  const schedule = useSelector((state) => state.mealPlan.schedule);
  const saving = useSelector((state) => state.mealPlan.saving);
  const shoppingList = useSelector(selectShoppingList);

  const [availableRecipes, setAvailableRecipes] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchMealPlan());
    const loadAllRecipes = async () => {
      const res = await axiosClient.get('/recipes', { params: { limit: 100 } });
      setAvailableRecipes(res.data.recipes);
    };
    loadAllRecipes();
  }, [dispatch]);

  const handleSave = async () => {
    await dispatch(persistMealPlan(schedule));
    alert('Đã lưu thực đơn tuần của bạn!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Lập thực đơn tuần (7 ngày × 3 bữa)</h1>
          <p className="text-sm text-gray-500">
            Chọn món cho từng bữa trong tuần và tự động tổng hợp nguyên liệu cần mua
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700"
          >
            <ShoppingCart className="w-4 h-4" /> Danh sách đi chợ ({shoppingList.length})
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700"
          >
            <Save className="w-4 h-4" /> {saving ? 'Đang lưu...' : 'Lưu thực đơn'}
          </button>
          <button
            onClick={() => dispatch(clearMealPlan())}
            className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 dark:border-gray-700 text-sm rounded-lg"
          >
            <RotateCcw className="w-4 h-4" /> Làm trống
          </button>
        </div>
      </div>

      <WeeklyMealGrid
        schedule={schedule}
        availableRecipes={availableRecipes}
        onSelectRecipe={(day, meal, recipe) => dispatch(setMealSlot({ day, meal, recipe }))}
        onRemoveRecipe={(day, meal) => dispatch(removeMealSlot({ day, meal }))}
      />

      <ShoppingListModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        shoppingList={shoppingList}
      />
    </div>
  );
};

export default MealPlannerPage;