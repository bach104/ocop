import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLoginMutation, useLazyVerifyTokenQuery, useLogoutMutation } from '../redux/features/auth/authAPI';
import { 
  setCredentials, 
  logout as logoutAction, 
  setLoading, 
  setError,
  clearError,
  setAuthChecked,
  selectCurrentUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
  selectAuthChecked as selectReduxAuthChecked
} from '../redux/features/auth/authSlice';

interface AuthContextType {
  user: ReturnType<typeof selectCurrentUser>;
  login: (account: string, password: string) => Promise<{
    success: boolean;
    role?: 'user' | 'admin';
    redirectTo?: string;
  }>;
  logout: () => Promise<void>;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  clearError: () => void;
  authChecked: boolean;
  verifyToken: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const reduxAuthChecked = useSelector(selectReduxAuthChecked);
  const [authChecked, setLocalAuthChecked] = useState(reduxAuthChecked);
  
  const [loginApi, { isLoading: loginLoading }] = useLoginMutation();
  const [triggerVerifyToken] = useLazyVerifyTokenQuery();
  const [logoutApi] = useLogoutMutation();

  useEffect(() => {
    setLocalAuthChecked(reduxAuthChecked);
  }, [reduxAuthChecked]);

  // Kiểm tra auth khi khởi động app - chỉ chạy 1 lần
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      
      console.log('🔄 Initial auth check');
      console.log('Token exists:', !!token);
      console.log('User exists:', !!userStr);
      
      if (!token || !userStr) {
        console.log('❌ No token or user in localStorage');
        dispatch(setAuthChecked(true));
        return;
      }

      try {
        dispatch(setLoading(true));
        console.log('🔐 Verifying token with server...');
        
        const response = await triggerVerifyToken().unwrap();
        
        console.log('Token verification response:', response);
        
        if (response.success && response.data) {
          // Sử dụng data từ verifyToken response
          const userData = {
            id: response.data.id || '',
            username: response.data.username || '',
            email: response.data.email,
            role: response.data.role as 'user' | 'admin',
          };
          
          console.log('✅ Token valid, setting credentials:', userData);
          
          dispatch(setCredentials({ 
            user: userData, 
            token: token 
          }));
          
          dispatch(setAuthChecked(true));
        } else {
          console.log('❌ Token verification failed');
          dispatch(logoutAction());
          dispatch(setAuthChecked(true));
        }
      } catch (err: any) {
        console.error('Auth check failed:', err);
        
        // Nếu là lỗi 401/403, token không hợp lệ
        if (err?.status === 401 || err?.status === 403) {
          console.log('❌ Token invalid or expired');
          dispatch(logoutAction());
        }
        
        dispatch(setAuthChecked(true));
      } finally {
        dispatch(setLoading(false));
      }
    };
    
    if (!reduxAuthChecked) {
      checkAuth();
    }
  }, [dispatch, triggerVerifyToken, reduxAuthChecked]);

  const login = async (account: string, password: string): Promise<{
    success: boolean;
    role?: 'user' | 'admin';
    redirectTo?: string;
  }> => {
    try {
      dispatch(clearError());
      dispatch(setLoading(true));
      
      console.log('🔐 Attempting login with account:', account);
      
      const response = await loginApi({ account, password }).unwrap();
      
      console.log('✅ Login API response:', response);
      
      if (response.success && response.data) {
        const userData = {
          id: response.data.id || '',
          username: response.data.username || response.data.name || '',
          email: response.data.email,
          role: response.data.role as 'user' | 'admin',
        };
        
        console.log('Parsed user data:', userData);
        
        dispatch(setCredentials({ 
          user: userData, 
          token: response.data.token 
        }));
        
        dispatch(setAuthChecked(true));
        
        const redirectTo = userData.role === 'admin' ? '/manager' : '/';
        
        return {
          success: true,
          role: userData.role,
          redirectTo
        };
      }
      
      return { success: false };
    } catch (err: any) {
      console.error('❌ Login error:', err);
      
      let errorMessage = 'Đăng nhập thất bại';
      if (err?.data?.errors?.length > 0) {
        errorMessage = err.data.errors[0];
      } else if (err?.data?.message) {
        errorMessage = err.data.message;
      } else if (err?.status === 401) {
        errorMessage = 'Thông tin đăng nhập không chính xác';
      } else if (err?.status === 500) {
        errorMessage = 'Lỗi server, vui lòng thử lại sau';
      }
      
      dispatch(setError(errorMessage));
      return { success: false };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const verifyToken = useCallback(async (): Promise<boolean> => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      return false;
    }

    try {
      console.log('🔐 Verifying token...');
      const response = await triggerVerifyToken().unwrap();
      
      const isValid = response.success === true;
      console.log('Token verification result:', isValid);
      
      return isValid;
    } catch (err: any) {
      console.error('Token verification failed:', err);
      return false;
    }
  }, [triggerVerifyToken]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
          // Gọi API logout trên server
          await logoutApi().unwrap();
          console.log('✅ Logged out from server');
        } catch (error) {
          console.error('Error calling logout API:', error);
          // Vẫn tiếp tục logout ở client ngay cả khi server lỗi
        }
      }
      
      // Xóa state và localStorage
      dispatch(logoutAction());
      dispatch(setAuthChecked(true));
      
      console.log('✅ Logged out from client');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleClearError = () => {
    dispatch(clearError());
  };

  const value: AuthContextType = {
    user,
    login,
    logout: handleLogout,
    loading,
    isAuthenticated,
    error,
    clearError: handleClearError,
    authChecked,
    verifyToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};