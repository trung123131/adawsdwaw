import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../api/axiosClient';

export const DAYS = [
  { key: 'Mon', label: 'Thứ 2' },
  { key: 'Tue', label: 'Thứ 3' },
  { key: 'Wed', label: 'Thứ 4' },
  { key: 'Thu', label: 'Thứ 5' },
  { key: 'Fri', label: 'Thứ 6' },
  { key: 'Sat', label: 'Thứ 7' },
  { key: 'Sun', label: 'Chủ nhật' },
];

export const MEALS = [
  { key: 'breakfast', label: 'Bữa sáng' },
  { key: 'lunch', label: 'Bữa trưa' },
  { key: 'dinner', label: 'Bữa tối' },
];

export const createEmptySchedule = () =>
  DAYS.reduce((acc, day) => {
    acc[day.key] = MEALS.reduce((mAcc, meal) => ({ ...mAcc, [meal.key]: null }), {});
    return acc;
  }, {});

export const fetchMealPlan = createAsyncThunk('mealPlan/fetch', async () => {
  const res = await axiosClient.get('/meal-plans');
  return res.data;
});

export const persistMealPlan = createAsyncThunk('mealPlan/save', async (schedule) => {
  const res = await axiosClient.put('/meal-plans', { schedule });
  return res.data;
});

const mealPlanSlice = createSlice({
  name: 'mealPlan',
  initialState: {
    schedule: createEmptySchedule(),
    saving: false,
  },
  reducers: {
    setMealSlot: (state, action) => {
      const { day, meal, recipe } = action.payload;
      if (!state.schedule[day]) state.schedule[day] = {};
      state.schedule[day][meal] = recipe;
    },
    removeMealSlot: (state, action) => {
      const { day, meal } = action.payload;
      if (state.schedule[day]) {
        state.schedule[day][meal] = null;
      }
    },
    clearMealPlan: (state) => {
      state.schedule = createEmptySchedule();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMealPlan.fulfilled, (state, action) => {
        const base = createEmptySchedule();
        const incoming = action.payload || {};
        DAYS.forEach(({ key }) => {
          if (incoming[key]) {
            base[key] = { ...base[key], ...incoming[key] };
          }
        });
        state.schedule = base;
      })
      .addCase(persistMealPlan.pending, (state) => {
        state.saving = true;
      })
      .addCase(persistMealPlan.fulfilled, (state) => {
        state.saving = false;
      });
  },
});

export const { setMealSlot, removeMealSlot, clearMealPlan } = mealPlanSlice.actions;

// Gộp nguyên liệu trùng (cùng tên + cùng đơn vị) bằng reduce
export const selectShoppingList = (state) => {
  const allRecipes = Object.values(state.mealPlan.schedule).flatMap((dayMeals) =>
    Object.values(dayMeals || {}).filter(Boolean)
  );

  const grouped = allRecipes.reduce((acc, recipe) => {
    (recipe.ingredients || []).forEach(({ name, quantity, unit }) => {
      const key = `${name.trim().toLowerCase()}_${unit.trim().toLowerCase()}`;
      if (!acc[key]) {
        acc[key] = { name: name.trim(), unit: unit.trim(), totalQuantity: 0 };
      }
      acc[key].totalQuantity += Number(quantity) || 0;
    });
    return acc;
  }, {});

  return Object.values(grouped);
};

export default mealPlanSlice.reducer;