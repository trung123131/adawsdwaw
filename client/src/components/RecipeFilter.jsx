import { useRef } from 'react';
import { Search } from 'lucide-react';

const RecipeFilter = ({
  keyword,
  onKeywordChange,
  category,
  onCategoryChange,
  difficulty,
  onDifficultyChange,
  maxTime,
  onMaxTimeChange,
  categories,
}) => {
  const searchInputRef = useRef(null);

  return (
    <section className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 grid grid-cols-1 md:grid-cols-4 gap-4">
      <div>
        <label htmlFor="search-name" className="block text-xs font-semibold mb-1">
          Tìm theo tên món
        </label>
        <div className="relative">
          <input
            ref={searchInputRef}
            id="search-name"
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="Ví dụ: Trứng chiên, Gỏi cuốn..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          <Search
            onClick={() => searchInputRef.current?.focus()}
            className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 cursor-pointer"
          />
        </div>
      </div>

      <div>
        <label htmlFor="filter-category" className="block text-xs font-semibold mb-1">
          Loại món
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
        >
          <option value="">Tất cả loại món</option>
          {(categories || []).map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-difficulty" className="block text-xs font-semibold mb-1">
          Độ khó
        </label>
        <select
          id="filter-difficulty"
          value={difficulty}
          onChange={(e) => onDifficultyChange(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
        >
          <option value="">Tất cả độ khó</option>
          <option value="Dễ">Dễ</option>
          <option value="Trung bình">Trung bình</option>
          <option value="Khó">Khó</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-time" className="block text-xs font-semibold mb-1">
          Thời gian tối đa (phút)
        </label>
        <input
          id="filter-time"
          type="number"
          min="1"
          value={maxTime}
          onChange={(e) => onMaxTimeChange(e.target.value)}
          placeholder="VD: 30"
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
        />
      </div>
    </section>
  );
};

export default RecipeFilter;