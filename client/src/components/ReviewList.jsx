import StarRating from './StarRating';

const ReviewList = ({ reviews }) => {
  if (!reviews || reviews.length === 0) {
    return <p className="text-sm text-gray-500 italic">Chưa có đánh giá nào cho công thức này.</p>;
  }

  return (
    <div className="space-y-3">
      {reviews.map((rev) => (
        <div
          key={rev._id}
          className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-sm">{rev.userId?.name || 'Thành viên'}</span>
            <StarRating rating={rev.rating} readonly />
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300">{rev.comment}</p>
          <span className="text-xs text-gray-400 mt-1 block">
            {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
          </span>
        </div>
      ))}
    </div>
  );
};

export default ReviewList;