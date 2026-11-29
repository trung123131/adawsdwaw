import { useState } from 'react';
import StarRating from './StarRating';

const ReviewForm = ({ onSubmit, submitting }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Vui lòng nhập nội dung nhận xét');
      return;
    }
    setError('');
    const ok = await onSubmit({ rating, comment });
    if (ok) {
      setComment('');
      setRating(5);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl space-y-3">
      <h4 className="font-semibold text-sm">Đánh giá món ăn này</h4>
      <div>
        <span className="block text-xs mb-1">Chọn số sao:</span>
        <StarRating rating={rating} onRate={setRating} />
      </div>
      <div>
        <label htmlFor="review-comment" className="block text-xs mb-1">
          Bình luận của bạn
        </label>
        <textarea
          id="review-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Chia sẻ cảm nhận sau khi nấu món này..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
        />
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 disabled:opacity-50"
      >
        {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
      </button>
    </form>
  );
};

export default ReviewForm;