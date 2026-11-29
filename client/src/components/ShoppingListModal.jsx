import { X, ShoppingBag } from 'lucide-react';

const ShoppingListModal = ({ isOpen, onClose, shoppingList }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
          <h3 className="text-lg font-bold flex items-center gap-2 text-orange-600">
            <ShoppingBag className="w-5 h-5" /> Danh sách đi chợ tuần này
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {shoppingList.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">
            Thực đơn tuần chưa có món ăn nào để tổng hợp nguyên liệu.
          </p>
        ) : (
          <ul className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
            {shoppingList.map((item) => (
              <li key={`${item.name}_${item.unit}`} className="py-2.5 flex justify-between text-sm">
                <span className="font-medium capitalize">{item.name}</span>
                <span className="font-bold text-orange-600">
                  {Number(item.totalQuantity.toFixed(2))} {item.unit}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShoppingListModal;