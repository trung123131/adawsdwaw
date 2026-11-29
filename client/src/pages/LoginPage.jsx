// client/src/pages/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 mt-8">
      <h1 className="text-2xl font-bold text-center mb-6">Đăng nhập BếpNhà</h1>
      {error && <div className="p-3 mb-4 text-sm bg-red-100 text-red-700 rounded-lg">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium mb-1">Email</label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
        </div>
        <div>
          <label htmlFor="login-pass" className="block text-sm font-medium mb-1">Mật khẩu</label>
          <input
            id="login-pass"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent"
          />
        </div>
        <button type="submit" className="w-full py-2.5 bg-orange-600 text-white font-semibold rounded-xl">
          Đăng nhập
        </button>
      </form>
      <p className="text-sm text-center mt-4 text-gray-500">
        Chưa có tài khoản? <Link to="/register" className="text-orange-600 underline">Đăng ký ngay</Link>
      </p>
    </div>
  );
};

export default LoginPage;