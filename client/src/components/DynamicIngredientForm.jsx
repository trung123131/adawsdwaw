import { Plus, Trash2 } from 'lucide-react';

const DynamicIngredientForm = ({ ingredients, onChange }) => {
  const handleItemChange = (index, field, value) => {
    const updated = ingredients.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    onChange(updated);
  };

  const handleAddRow = () => {
    onChange([...ingredients, { id: Date.now(), name: '', quantity: '', unit: '' }]);
  };

  const handleRemoveRow = (index) => {
    if (ingredients.length <= 1) return;
    onChange(ingredients.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Danh sách nguyên liệu *</span>
        <button
          type="button"
          onClick={handleAddRow}
          className="flex items-center gap-1 text-xs px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg font-medium hover:bg-orange-200"
        >
          <Plus className="w-4 h-4" /> Thêm dòng
        </button>
      </div>

      {ingredients.map((item, idx) => (
        <div key={item.id || item._id || idx} className="grid grid-cols-12 gap-2 items-center">
          <input
            type="text"
            placeholder="Tên nguyên liệu (VD: Trứng gà)"
            value={item.name}
            onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
            className="col-span-6 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          <input
            type="number"
            step="any"
            min="0"
            placeholder="Số lượng"
            value={item.quantity}
            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
            className="col-span-3 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          <input
            type="text"
            placeholder="Đơn vị (quả, gram...)"
            value={item.unit}
            onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
            className="col-span-2 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          <button
            type="button"
            onClick={() => handleRemoveRow(idx)}
            disabled={ingredients.length <= 1}
            className="col-span-1 flex justify-center text-red-500 disabled:opacity-30"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default DynamicIngredientForm;