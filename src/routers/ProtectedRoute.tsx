import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import React, { useEffect } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole 
}) => {
  const { user, loading, isAuthenticated, authChecked } = useAuth();

  console.log('ProtectedRoute - Status:', {
    user: user?.username,
    isAuthenticated,
    requiredRole,
    authChecked,
    loading
  });

  if (loading || !authChecked) {
    console.log('ProtectedRoute - đang loading hoặc chưa check auth');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          <p className="mt-4 text-gray-600">Đang kiểm tra xác thực...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    console.log('ProtectedRoute - chưa đăng nhập, redirect to login');
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    console.log(`ProtectedRoute - role không đủ: user.role=${user.role}, required=${requiredRole}`);
    return <Navigate to="/" replace />;
  }

  console.log('ProtectedRoute - cho phép truy cập');
  return <>{children}</>;
};

export default ProtectedRoute;