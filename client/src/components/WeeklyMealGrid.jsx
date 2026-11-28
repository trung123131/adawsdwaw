import { Trash2, Plus } from 'lucide-react';
import { DAYS, MEALS } from '../store/mealPlanSlice';

const WeeklyMealGrid = ({ schedule, availableRecipes, onSelectRecipe, onRemoveRecipe }) => {
  return (
    <div className="overflow-x-auto bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
      <table className="w-full min-w-[850px] border-collapse text-sm">
        <thead>
          <tr className="bg-orange-600 text-white">
            <th className="p-3 text-left w-28">Bữa / Ngày</th>
            {DAYS.map((day) => (
              <th key={day.key} className="p-3 text-center border-l border-orange-500">
                {day.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MEALS.map((meal) => (
            <tr key={meal.key} className="border-t border-gray-200 dark:border-gray-800">
              <td className="p-3 font-semibold bg-gray-50 dark:bg-gray-800/50">{meal.label}</td>
              {DAYS.map((day) => {
                const chosen = schedule?.[day.key]?.[meal.key];
                return (
                  <td
                    key={`${day.key}-${meal.key}`}
                    className="p-2.5 border-l border-gray-200 dark:border-gray-800 align-top"
                  >
                    {chosen ? (
                      <div className="p-2 rounded-lg bg-orange-50 dark:bg-gray-800 border border-orange-200 dark:border-gray-700 flex flex-col justify-between gap-2">
                        <span className="font-medium text-xs line-clamp-2">{chosen.title}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveRecipe(day.key, meal.key)}
                          className="self-end text-red-500 hover:text-red-700"
                          title="Xóa khỏi bữa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <select
                          aria-label={`Chọn món ${meal.label} ${day.label}`}
                          value=""
                          onChange={(e) => {
                            const found = availableRecipes.find((r) => r._id === e.target.value);
                            if (found) onSelectRecipe(day.key, meal.key, found);
                          }}
                          className="w-full text-xs p-1.5 rounded border border-dashed border-gray-300 dark:border-gray-700 bg-transparent text-gray-500"
                        >
                          <option value="">+ Thêm món</option>
                          {availableRecipes.map((rec) => (
                            <option key={rec._id} value={rec._id}>
                              {rec.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default WeeklyMealGrid;