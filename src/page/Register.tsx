import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useRegisterMutation } from '../redux/features/auth/authAPI';
import { useAppDispatch } from '../redux/hooks';
import {  clearError } from '../redux/features/auth/authSlice';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [registerUser, { isLoading, error: apiError }] = useRegisterMutation();

  // Xử lý countdown chuyển trang
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    
    if (successMessage && secondsLeft > 0) {
      timer = setTimeout(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (successMessage && secondsLeft === 0) {
      navigate('/login', { 
        state: { 
          registeredEmail: formData.email,
          message: 'Đăng ký thành công! Vui lòng đăng nhập.' 
        } 
      });
    }
    
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [successMessage, secondsLeft, navigate, formData.email]);

  // Xử lý API errors
  useEffect(() => {
    if (apiError) {
      const errorData = apiError as any;
      if (errorData.data?.errors && Array.isArray(errorData.data.errors)) {
        setValidationErrors(errorData.data.errors);
      } else {
        setValidationErrors([errorData.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.']);
      }
    } else {
      setValidationErrors([]);
    }
  }, [apiError]);

  // Validation form
  const validateForm = (): boolean => {
    const newErrors: string[] = [];
    const { username, email, password, confirmPassword } = formData;

    if (!username.trim()) newErrors.push('Vui lòng nhập tên người dùng');
    if (!email.trim()) newErrors.push('Vui lòng nhập email');
    if (!password) newErrors.push('Vui lòng nhập mật khẩu');
    if (!confirmPassword) newErrors.push('Vui lòng xác nhận mật khẩu');

    if (username.trim() && username.length < 3) {
      newErrors.push('Tên người dùng phải có ít nhất 3 ký tự');
    }
    
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (username.trim() && !usernameRegex.test(username)) {
      newErrors.push('Tên người dùng chỉ được chứa chữ cái, số và gạch dưới');
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (email.trim() && !emailRegex.test(email)) {
      newErrors.push('Email không hợp lệ');
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{6,}$/;
    if (password && !passwordRegex.test(password)) {
      newErrors.push('Mật khẩu yêu cầu ít nhất 6 ký tự, bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt');
    }

    if (password && confirmPassword && password !== confirmPassword) {
      newErrors.push('Mật khẩu xác nhận không khớp');
    }

    setValidationErrors(newErrors);
    dispatch(clearError());
    return newErrors.length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
    dispatch(clearError());
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const response = await registerUser({
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password
      }).unwrap();

      if (response.success) {
        setSuccessMessage(response.message || 'Đăng ký thành công!');
        setSecondsLeft(3);
        
        setFormData({
          username: '',
          email: '',
          password: '',
          confirmPassword: ''
        });
      }
    } catch (error: any) {
      console.error('Register error:', error);
    }
  };

  const handleNavigateToLogin = () => {
    navigate('/login', { 
      state: { 
        registeredEmail: formData.email,
        message: 'Đăng ký thành công! Vui lòng đăng nhập.' 
      } 
    });
  };

  const renderPasswordRequirements = () => {
    const { password } = formData;
    const requirements = [
      { label: 'Ít nhất 6 ký tự', met: password.length >= 6 },
      { label: 'Ít nhất 1 chữ hoa (A-Z)', met: /[A-Z]/.test(password) },
      { label: 'Ít nhất 1 chữ thường (a-z)', met: /[a-z]/.test(password) },
      { label: 'Ít nhất 1 số (0-9)', met: /\d/.test(password) },
      { label: 'Ít nhất 1 ký tự đặc biệt', met: /[^A-Za-z0-9]/.test(password) },
    ];

    return (
      <div className="mt-2 space-y-1">
        <p className="text-xs text-gray-600 font-medium">Yêu cầu mật khẩu:</p>
        {requirements.map((req, index) => (
          <div key={index} className="flex items-center text-xs">
            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${req.met ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            <span className={req.met ? 'text-green-600' : 'text-gray-500'}>{req.label}</span>
          </div>
        ))}
      </div>
    );
  };

  if (successMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-lg text-center">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <i className="ri-checkbox-circle-line text-3xl text-green-600"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Đăng ký thành công!</h2>
            <p className="text-gray-600 mb-6">{successMessage}</p>
            
            <div className="space-y-4 w-full">
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <i className="ri-information-line mr-2"></i>
                  Bạn sẽ được tự động chuyển đến trang đăng nhập trong {secondsLeft} giây...
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleNavigateToLogin}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-4 rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition duration-200 flex items-center justify-center"
                >
                  <i className="ri-login-box-line mr-2"></i>
                  Đi đến đăng nhập ngay
                </button>
                
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-50 transition duration-200 flex items-center justify-center"
                >
                  <i className="ri-home-line mr-2"></i>
                  Về trang chủ
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-lg">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Đăng ký tài khoản
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Tham gia hệ thống quản lý nông sản Thái Nguyên
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
          {validationErrors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <i className="ri-error-warning-line text-red-500 mt-0.5 mr-2"></i>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-800 mb-1">Có lỗi xảy ra:</h3>
                  <ul className="list-disc pl-4 text-sm text-red-700 space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Tên người dùng *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="ri-user-line text-gray-400"></i>
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="pl-10 appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  placeholder="Nhập tên người dùng"
                  autoComplete="username"
                  disabled={isLoading}
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">3-20 ký tự, chỉ chứa chữ, số và gạch dưới</p>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="ri-mail-line text-gray-400"></i>
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-10 appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  placeholder="example@email.com"
                  autoComplete="email"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="ri-lock-line text-gray-400"></i>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  placeholder="Nhập mật khẩu"
                  autoComplete="new-password"
                  disabled={isLoading}
                />
              </div>
              {renderPasswordRequirements()}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Xác nhận mật khẩu *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="ri-lock-unlock-line text-gray-400"></i>
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="pl-10 appearance-none relative block w-full px-3 py-2.5 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  placeholder="Nhập lại mật khẩu"
                  autoComplete="new-password"
                  disabled={isLoading}
                />
              </div>
              {formData.password && formData.confirmPassword && formData.password === formData.confirmPassword && (
                <p className="mt-1 text-xs text-green-600">
                  <i className="ri-check-line mr-1"></i>
                  Mật khẩu khớp
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                disabled={isLoading}
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="terms" className="text-gray-700">
                Tôi đồng ý với{' '}
                <a href="#" className="text-green-600 hover:text-green-500 font-medium">
                  điều khoản sử dụng
                </a>{' '}
                và{' '}
                <a href="#" className="text-green-600 hover:text-green-500 font-medium">
                  chính sách bảo mật
                </a>
              </label>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              {isLoading ? (
                <span className="flex items-center">
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                  Đang xử lý...
                </span>
              ) : (
                <span className="flex items-center">
                  <i className="ri-user-add-line mr-2"></i>
                  Đăng ký tài khoản
                </span>
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Đã có tài khoản?{' '}
              <Link
                to="/login"
                className="font-medium text-green-600 hover:text-green-500 transition duration-200"
              >
                Đăng nhập ngay
              </Link>
            </p>
            <p className="mt-3 text-xs text-gray-500">
              Hệ thống quản lý địa điểm sản xuất nông sản OCOP Thái Nguyên
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;