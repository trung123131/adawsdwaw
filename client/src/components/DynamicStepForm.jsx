import { Plus, Trash2 } from 'lucide-react';

const DynamicStepForm = ({ steps, onChange }) => {
  const handleStepChange = (index, value) => {
    const updated = steps.map((step, idx) =>
      idx === index ? { ...step, instruction: value } : step
    );
    onChange(updated);
  };

  const handleAddStep = () => {
    onChange([...steps, { id: Date.now(), instruction: '' }]);
  };

  const handleRemoveStep = (index) => {
    if (steps.length <= 1) return;
    onChange(steps.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Các bước thực hiện *</span>
        <button
          type="button"
          onClick={handleAddStep}
          className="flex items-center gap-1 text-xs px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg font-medium hover:bg-orange-200"
        >
          <Plus className="w-4 h-4" /> Thêm bước
        </button>
      </div>

      {steps.map((step, idx) => (
        <div key={step.id || step._id || idx} className="flex items-start gap-2">
          <span className="px-2.5 py-2 text-xs font-bold bg-gray-200 dark:bg-gray-800 rounded-lg">
            B{idx + 1}
          </span>
          <textarea
            rows={2}
            placeholder={`Mô tả chi tiết bước ${idx + 1}...`}
            value={step.instruction}
            onChange={(e) => handleStepChange(idx, e.target.value)}
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
          <button
            type="button"
            onClick={() => handleRemoveStep(idx)}
            disabled={steps.length <= 1}
            className="p-2 text-red-500 disabled:opacity-30"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default DynamicStepForm;