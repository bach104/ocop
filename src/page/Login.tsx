import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, isAuthenticated, loading, error, clearError, authChecked, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Nếu đã đăng nhập, chuyển hướng
  useEffect(() => {
    if (authChecked && isAuthenticated && user && location.pathname === '/login') {
      console.log('✅ User already authenticated, redirecting...');
      const redirectPath = user.role === 'admin' ? '/manager' : '/';
      navigate(redirectPath, { replace: true });
    }
  }, [authChecked, isAuthenticated, user, navigate, location.pathname]);

  // Xử lý thông báo từ route state
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      if (location.state.registeredEmail) {
        setAccount(location.state.registeredEmail);
      }
      window.history.replaceState({}, document.title);
    }
    
    if (location.state?.error) {
      setLocalError(location.state.error);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // Đồng bộ error từ auth context
  useEffect(() => {
    if (error) {
      setLocalError(error);
      setIsSubmitting(false);
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();
    setIsSubmitting(true);
    
    // Validation
    if (!account.trim()) {
      setLocalError('Vui lòng nhập email hoặc username');
      setIsSubmitting(false);
      return;
    }
    
    if (!password) {
      setLocalError('Vui lòng nhập mật khẩu');
      setIsSubmitting(false);
      return;
    }
    
    if (account.trim().length < 3) {
      setLocalError('Tài khoản phải có ít nhất 3 ký tự');
      setIsSubmitting(false);
      return;
    }
    
    if (password.length < 6) {
      setLocalError('Mật khẩu phải có ít nhất 6 ký tự');
      setIsSubmitting(false);
      return;
    }

    try {
      console.log('🔐 Attempting login...');
      const result = await login(account.trim(), password);
      
      console.log('Login result:', result);
      
      if (result.success && result.redirectTo) {
        console.log('✅ Login successful, redirecting to:', result.redirectTo);
        // Sử dụng setTimeout để đảm bảo state được cập nhật
        setTimeout(() => {
          navigate(result.redirectTo!, { replace: true });
        }, 100);
      } else if (!result.success) {
        setLocalError('Thông tin đăng nhập không chính xác');
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error('Login error:', err);
      setLocalError('Đã có lỗi xảy ra. Vui lòng thử lại.');
      setIsSubmitting(false);
    }
  };

  const handleClearMessages = () => {
    setLocalError('');
    setSuccessMessage('');
    clearError();
  };

  // Hiển thị loading nếu chưa check auth xong
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra đăng nhập...</p>
        </div>
      </div>
    );
  }

  // Hiển thị loading nếu đã đăng nhập và đang chuyển hướng
  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600">Đang chuyển hướng...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-lg">
        <div>
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 p-3 rounded-full">
              <i className="ri-user-line text-3xl text-green-600"></i>
            </div>
          </div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
            Đăng nhập
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Hệ thống quản lý địa điểm nông sản Thái Nguyên
          </p>
        </div>
        
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <div className="flex items-center">
              <i className="ri-checkbox-circle-line mr-2"></i>
              <span>{successMessage}</span>
            </div>
          </div>
        )}
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {localError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <div className="flex items-center">
                <i className="ri-error-warning-line mr-2"></i>
                <span>{localError}</span>
              </div>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="account" className="block text-sm font-medium text-gray-700 mb-1">
                Email hoặc Username *
              </label>
              <input
                id="account"
                name="account"
                type="text"
                required
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập email hoặc username"
                disabled={loading || isSubmitting}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Nhập mật khẩu"
                disabled={loading || isSubmitting}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading || isSubmitting}
              className="w-full py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              {loading || isSubmitting ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang đăng nhập...
                </span>
              ) : (
                'Đăng nhập'
              )}
            </button>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Chưa có tài khoản?{' '}
              <Link 
                to="/register" 
                className="font-medium text-green-600 hover:text-green-500"
              >
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;