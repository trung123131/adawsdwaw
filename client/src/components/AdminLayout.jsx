import { Outlet, NavLink } from 'react-router-dom';

const AdminLayout = () => {
  return (
    <div className="space-y-6">
      <div className="bg-orange-50 dark:bg-gray-900 p-4 rounded-xl border border-orange-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-orange-700 dark:text-orange-400">
            Bảng điều khiển Quản trị viên
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Duyệt công thức, kiểm duyệt bình luận, quản lý danh mục & thống kê
          </p>
        </div>
        <NavLink
          to="/admin"
          className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium"
        >
          Tổng quan quản trị
        </NavLink>
      </div>
      <Outlet />
    </div>
  );
};

export default AdminLayout;