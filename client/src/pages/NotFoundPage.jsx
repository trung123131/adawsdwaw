// client/src/pages/NotFoundPage.jsx
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="text-center py-20 space-y-4">
      <h1 className="text-6xl font-extrabold text-orange-600">404</h1>
      <p className="text-lg font-medium">Trang bạn tìm kiếm không tồn tại!</p>
      <Link to="/" className="inline-block px-5 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-medium">
        Quay về trang chủ
      </Link>
    </div>
  );
};

export default NotFoundPage;