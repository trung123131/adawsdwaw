import { NavLink, Link, useNavigate } from 'react-router-dom';
import { ChefHat, PlusCircle, Heart, CalendarDays, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-orange-600 text-white'
        : 'text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-gray-800'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-orange-600">
          <ChefHat className="w-7 h-7" />
          <span>BếpNhà</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <NavLink to="/" end className={navClass}>
            Khám phá
          </NavLink>

          {user && (
            <>
              <NavLink to="/recipes/new" className={navClass}>
                <PlusCircle className="w-4 h-4" /> Đăng món
              </NavLink>
              <NavLink to="/favorites" className={navClass}>
                <Heart className="w-4 h-4" /> Yêu thích & Của tôi
              </NavLink>
              <NavLink to="/meal-planner" className={navClass}>
                <CalendarDays className="w-4 h-4" /> Thực đơn tuần
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navClass}>
              <ShieldCheck className="w-4 h-4" /> Quản trị
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium hidden sm:inline">Xin chào, {user.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-800 rounded-lg hover:bg-red-100 hover:text-red-600"
              >
                <LogOut className="w-4 h-4" /> Thoát
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 text-sm font-medium hover:text-orange-600">
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-3 py-1.5 text-sm font-medium bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;