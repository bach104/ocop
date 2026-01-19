import React, { useState } from 'react';
import StatsModal from './StatsModal';

interface ManagerHeaderProps {
  user: any;
  loading: boolean;
  locations: any[];
  onRefresh: () => void;
  onAddNew: () => void;
  onLogout: () => void;
  isMobileMenuOpen: boolean;
  onMobileMenuToggle: () => void;
}

const ManagerHeader: React.FC<ManagerHeaderProps> = ({
  user,
  loading,
  locations,
  onRefresh,
  onAddNew,
  onLogout,
  isMobileMenuOpen,
  onMobileMenuToggle,
}) => {
  const [showStats, setShowStats] = useState(false);

  return (
    <>
      <div className="bg-white shadow">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              {/* Mobile Menu Button */}
              <button
                onClick={onMobileMenuToggle}
                className="md:hidden p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100 mr-2"
              >
                <i className={`ri-${isMobileMenuOpen ? 'close-line' : 'menu-line'} text-xl`}></i>
              </button>
              
              <div>
                <h1 className="text-lg md:text-2xl font-bold text-gray-900">Quản lý địa điểm</h1>
                <p className="text-xs md:text-sm text-gray-600">Xin chào, {user?.username || user?.email || 'Admin'}</p>
              </div>
            </div>
            
            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-4">
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
              </span>
              
              {/* Nút thống kê */}
              <button
                onClick={() => setShowStats(true)}
                className="flex items-center px-4 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                title="Xem thống kê"
              >
                <i className="ri-bar-chart-line mr-2"></i>
                Thống kê
              </button>
              
              <button
                onClick={onRefresh}
                disabled={loading}
                className="flex items-center px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
                    Đang tải...
                  </>
                ) : (
                  <>
                    <i className="ri-refresh-line mr-2"></i>
                    Làm mới
                  </>
                )}
              </button>
              <button
                onClick={onLogout}
                className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <i className="ri-logout-box-r-line mr-2"></i>
                Đăng xuất
              </button>
            </div>

            {/* Mobile Actions Button */}
            <div className="md:hidden">
              <button
                onClick={onMobileMenuToggle}
                className="p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100"
              >
                <i className="ri-more-2-fill text-xl"></i>
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-4">
              <div className="flex flex-col space-y-3">
                <div className="px-4">
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm inline-block">
                    {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                  </span>
                </div>
                
                <button
                  onClick={() => {
                    onRefresh();
                    onMobileMenuToggle();
                  }}
                  disabled={loading}
                  className="flex items-center px-4 py-3 text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
                      Đang tải...
                    </>
                  ) : (
                    <>
                      <i className="ri-refresh-line mr-3"></i>
                      Làm mới dữ liệu
                    </>
                  )}
                </button>
                <button
                    className="flex items-center px-4 py-3 text-purple-600 hover:bg-purple-50 transition-colors"
                    onClick={() => {
                    setShowStats(true);
                    onMobileMenuToggle();
                  }}
                    >
                  <i className="ri-bar-chart-line mr-3"></i>
                  Xem thống kê
                </button>
                <button
                  onClick={() => {
                    onAddNew();
                    onMobileMenuToggle();
                  }}
                  className="flex items-center px-4 py-3 text-green-600 hover:bg-green-50 transition-colors"
                >
                  <i className="ri-add-circle-line mr-3"></i>
                  Thêm địa điểm mới
                </button>
                <button
                  onClick={onLogout}
                  className="flex items-center px-4 py-3 text-red-600 hover:bg-red-50 transition-colors"
                >
                  <i className="ri-logout-box-r-line mr-3"></i>
                  Đăng xuất
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal thống kê */}
      <StatsModal
        isOpen={showStats}
        onClose={() => setShowStats(false)}
        locations={locations}
      />
    </>
  );
};

export default ManagerHeader;