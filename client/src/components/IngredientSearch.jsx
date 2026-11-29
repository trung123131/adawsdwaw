import { useState } from 'react';
import { X, Plus } from 'lucide-react';

const IngredientSearch = ({ selectedIngredients, onChangeIngredients, onClear }) => {
  const [inputVal, setInputVal] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (!trimmed) return;
    if (!selectedIngredients.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      onChangeIngredients([...selectedIngredients, trimmed]);
    }
    setInputVal('');
  };

  const handleRemove = (target) => {
    onChangeIngredients(selectedIngredients.filter((item) => item !== target));
  };

  return (
    <section className="bg-orange-50/70 dark:bg-gray-900 p-4 rounded-xl border border-orange-200 dark:border-gray-800">
      <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[220px]">
          <label htmlFor="ingredient-input" className="block text-xs font-semibold mb-1 text-orange-800 dark:text-orange-400">
            Tìm món theo nguyên liệu đang có trong tủ lạnh (nhập từng món rồi bấm Thêm)
          </label>
          <input
            id="ingredient-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="VD: trứng gà, cà chua, thịt ba chỉ..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-orange-300 dark:border-gray-700 bg-white dark:bg-gray-950"
          />
        </div>
        <button
          type="submit"
          className="flex items-center gap-1 px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700"
        >
          <Plus className="w-4 h-4" /> Thêm nguyên liệu
        </button>
        {selectedIngredients.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="px-3 py-2 text-sm text-gray-600 dark:text-gray-300 underline"
          >
            Xóa tất cả
          </button>
        )}
      </form>

      {selectedIngredients.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {selectedIngredients.map((ing) => (
            <span
              key={ing}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-orange-600 text-white"
            >
              {ing}
              <button type="button" onClick={() => handleRemove(ing)} aria-label={`Xóa ${ing}`}>
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

export default IngredientSearch;