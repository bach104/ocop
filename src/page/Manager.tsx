import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
// Import từ locationSlice
import {
  clearError,
  clearSuccess,
  selectAllLocations,
  selectLocationLoading,
  selectLocationError,
  selectLocationSuccess,
} from '../redux/features/locations/locationSlice';
// Import từ locationAPI
import {
  fetchLocations,
  createLocation,
  updateLocation,
  deleteLocation,
} from '../redux/features/locations/locationAPI';

interface LocationFormData {
  ten: string;
  nhomSanPham: string;
  sanPhamTieuBieu: string;
  diaChi: string;
  lat: number;
  lng: number;
  lienHe: string;
  soDienThoai: string;
  gioMoCua: string;
  xepHang: string;
  image: string;
  huyen: string;
}

const Manager: React.FC = () => {
  const dispatch = useAppDispatch();
  const locations = useAppSelector(selectAllLocations);
  const loading = useAppSelector(selectLocationLoading);
  const error = useAppSelector(selectLocationError);
  const success = useAppSelector(selectLocationSuccess);
  
  const [editingLocation, setEditingLocation] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('🔄 Manager component mounted, fetching locations...');
    dispatch(fetchLocations());
  }, [dispatch]);

  useEffect(() => {
    if (success) {
      console.log('✅ Operation successful, refreshing locations...');
      dispatch(fetchLocations());
      dispatch(clearSuccess());
    }
  }, [success, dispatch]);

  useEffect(() => {
    if (error) {
      console.error('❌ Location error:', error);
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  const handleDeleteClick = (id: string) => {
    setLocationToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    if (!locationToDelete) return;
    
    console.log('🗑️ Deleting location:', locationToDelete);
    const result = await dispatch(deleteLocation(locationToDelete));
    
    if (result.meta.requestStatus === 'fulfilled') {
      alert('Đã xóa địa điểm thành công!');
    } else {
      alert('Không thể xóa địa điểm: ' + (result.payload as any)?.message || 'Lỗi không xác định');
    }
    
    setShowDeleteConfirm(false);
    setLocationToDelete(null);
  };

  const handleEdit = (location: any) => {
    setEditingLocation({ ...location });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLocation) return;

    console.log('📝 Submitting location:', editingLocation);

    const locationData: LocationFormData = {
      ten: editingLocation.ten,
      nhomSanPham: editingLocation.nhomSanPham,
      sanPhamTieuBieu: editingLocation.sanPhamTieuBieu || '',
      diaChi: editingLocation.diaChi,
      lat: editingLocation.lat,
      lng: editingLocation.lng,
      lienHe: editingLocation.lienHe || '',
      soDienThoai: editingLocation.soDienThoai || '',
      gioMoCua: editingLocation.gioMoCua,
      xepHang: editingLocation.xepHang,
      image: editingLocation.image || 'https://picsum.photos/seed/location/600/400',
      huyen: editingLocation.huyen,
    };

    try {
      let result;
      if (editingLocation._id) {
        // Cập nhật địa điểm đã có
        result = await dispatch(updateLocation({ 
          id: editingLocation._id, 
          data: locationData 
        }));
      } else {
        // Thêm địa điểm mới
        result = await dispatch(createLocation(locationData));
      }

      if (result.meta.requestStatus === 'fulfilled') {
        alert(editingLocation._id ? 'Cập nhật địa điểm thành công!' : 'Thêm địa điểm thành công!');
        setShowForm(false);
        setEditingLocation(null);
      } else {
        const errorMsg = (result.payload as any)?.message || 'Lỗi không xác định';
        alert(`Lỗi: ${errorMsg}`);
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      alert('Đã xảy ra lỗi: ' + (error.message || 'Lỗi không xác định'));
    }
  };

  const handleAddNew = () => {
    setEditingLocation({
      ten: '',
      nhomSanPham: 'Chè OCOP',
      sanPhamTieuBieu: '',
      diaChi: '',
      lat: 21.545,
      lng: 105.785,
      lienHe: '',
      soDienThoai: '',
      gioMoCua: '08:00 – 17:00',
      xepHang: '3 sao',
      image: 'https://picsum.photos/seed/location/600/400',
      huyen: 'tp-thai-nguyen'
    });
    setShowForm(true);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);
    
    try {
      console.log('🚪 Đang đăng xuất...');
      await logout();
      console.log('✅ Đăng xuất thành công, chuyển hướng...');
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('❌ Lỗi khi đăng xuất:', error);
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (loading && locations.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Error Notification */}
      {error && (
        <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:top-4 md:w-96 z-50">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <i className="ri-error-warning-line text-red-500"></i>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => dispatch(clearError())}
                  className="text-red-700 hover:text-red-900"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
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
              <button
                onClick={() => dispatch(fetchLocations())}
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
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoggingOut ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-red-600 mr-2"></div>
                    Đang đăng xuất...
                  </>
                ) : (
                  <>
                    <i className="ri-logout-box-r-line mr-2"></i>
                    Đăng xuất
                  </>
                )}
              </button>
            </div>

            {/* Mobile Actions Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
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
                    dispatch(fetchLocations());
                    setIsMobileMenuOpen(false);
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
                  onClick={() => {
                    handleAddNew();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center px-4 py-3 text-green-600 hover:bg-green-50 transition-colors"
                >
                  <i className="ri-add-circle-line mr-3"></i>
                  Thêm địa điểm mới
                </button>
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex items-center px-4 py-3 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-3"></div>
                      Đang đăng xuất...
                    </>
                  ) : (
                    <>
                      <i className="ri-logout-box-r-line mr-3"></i>
                      Đăng xuất
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-3 sm:px-4 md:px-6 lg:px-8 py-4 md:py-6 lg:py-8">
        {/* Thống kê */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6 mb-6 md:mb-8">
          <div className="bg-white rounded-lg md:rounded-xl shadow p-4 md:p-6">
            <div className="flex items-center">
              <div className="p-2 md:p-3 rounded-lg bg-green-100 text-green-600">
                <i className="ri-map-pin-line text-lg md:text-2xl"></i>
              </div>
              <div className="ml-3 md:ml-4">
                <p className="text-xs md:text-sm text-gray-600">Tổng địa điểm</p>
                <p className="text-xl md:text-2xl font-bold">{locations.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg md:rounded-xl shadow p-4 md:p-6">
            <div className="flex items-center">
              <div className="p-2 md:p-3 rounded-lg bg-blue-100 text-blue-600">
                <i className="ri-star-line text-lg md:text-2xl"></i>
              </div>
              <div className="ml-3 md:ml-4">
                <p className="text-xs md:text-sm text-gray-600">Địa điểm 5 sao</p>
                <p className="text-xl md:text-2xl font-bold">
                  {locations.filter(l => l.xepHang === '5 sao').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg md:rounded-xl shadow p-4 md:p-6">
            <div className="flex items-center">
              <div className="p-2 md:p-3 rounded-lg bg-purple-100 text-purple-600">
                <i className="ri-leaf-line text-lg md:text-2xl"></i>
              </div>
              <div className="ml-3 md:ml-4">
                <p className="text-xs md:text-sm text-gray-600">Chè OCOP</p>
                <p className="text-xl md:text-2xl font-bold">
                  {locations.filter(l => l.nhomSanPham === 'Chè OCOP').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg md:rounded-xl shadow p-4 md:p-6">
            <button
              onClick={handleAddNew}
              disabled={loading}
              className="w-full h-full flex flex-col items-center justify-center p-3 md:p-4 border-2 border-dashed border-green-300 rounded-lg md:rounded-xl hover:bg-green-50 transition-colors disabled:opacity-50"
            >
              <i className="ri-add-circle-line text-xl md:text-3xl text-green-500 mb-1 md:mb-2"></i>
              <span className="text-xs md:text-sm text-green-600 font-medium text-center">
                Thêm địa điểm mới
              </span>
            </button>
          </div>
        </div>

        {/* Bảng danh sách */}
        <div className="bg-white shadow-lg md:shadow-xl rounded-lg md:rounded-xl overflow-hidden">
          <div className="px-3 md:px-6 py-3 md:py-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold text-gray-800">Danh sách địa điểm</h2>
            <div className="flex items-center justify-between w-full sm:w-auto">
              <span className="text-xs md:text-sm text-gray-500">{locations.length} địa điểm</span>
              <button
                onClick={() => dispatch(fetchLocations())}
                disabled={loading}
                className="md:hidden ml-2 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                title="Làm mới"
              >
                <i className="ri-refresh-line"></i>
              </button>
            </div>
          </div>
          
          {locations.length === 0 ? (
            <div className="p-6 md:p-8 text-center">
              <i className="ri-map-pin-line text-3xl md:text-4xl text-gray-300 mb-3 md:mb-4"></i>
              <p className="text-gray-500 text-sm md:text-base">Chưa có địa điểm nào. Hãy thêm địa điểm mới!</p>
            </div>
          ) : (
            <>
              {/* Mobile View - Card List */}
              <div className="md:hidden">
                <div className="divide-y divide-gray-200">
                  {locations.map((location) => (
                    <div key={location._id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <img
                            className="h-12 w-12 rounded-lg object-cover"
                            src={location.image || `https://picsum.photos/seed/${location._id}/48/48`}
                            alt={location.ten}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${location._id}/48/48`;
                            }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-sm font-medium text-gray-900 truncate">
                                {location.ten}
                              </h3>
                              <p className="text-xs text-gray-500 mt-1">{location.huyen}</p>
                            </div>
                            <div className="flex space-x-2 ml-2">
                              <button
                                onClick={() => handleEdit(location)}
                                disabled={loading}
                                className="p-1 text-blue-600 hover:text-blue-900 disabled:opacity-50"
                                title="Sửa"
                              >
                                <i className="ri-edit-line text-lg"></i>
                              </button>
                              <button
                                onClick={() => handleDeleteClick(location._id)}
                                disabled={loading}
                                className="p-1 text-red-600 hover:text-red-900 disabled:opacity-50"
                                title="Xóa"
                              >
                                <i className="ri-delete-bin-line text-lg"></i>
                              </button>
                            </div>
                          </div>
                          
                          <div className="mt-2">
                            <span className={`px-2 py-0.5 inline-flex text-xs font-semibold rounded-full ${
                              location.nhomSanPham === 'Chè OCOP' ? 'bg-green-100 text-green-800' :
                              location.nhomSanPham === 'Cây ăn quả' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {location.nhomSanPham}
                            </span>
                          </div>
                          
                          <div className="mt-2 text-xs text-gray-600">
                            <div className="truncate">{location.diaChi}</div>
                            <div className="flex items-center mt-1">
                              <div className="flex text-yellow-400 mr-2">
                                {(() => {
                                  const stars = parseInt(location.xepHang);
                                  return '★'.repeat(stars) + '☆'.repeat(5 - stars);
                                })()}
                              </div>
                              <span>{location.xepHang}</span>
                            </div>
                            {location.soDienThoai && (
                              <div className="mt-1 font-medium">{location.soDienThoai}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Desktop View - Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tên địa điểm
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nhóm sản phẩm
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Địa chỉ
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Xếp hạng
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Liên hệ
                      </th>
                      <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {locations.map((location) => (
                      <tr key={location._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                              <img
                                className="h-10 w-10 rounded-lg object-cover"
                                src={location.image || `https://picsum.photos/seed/${location._id}/40/40`}
                                alt={location.ten}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${location._id}/40/40`;
                                }}
                              />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {location.ten}
                              </div>
                              <div className="text-sm text-gray-500">
                                {location.huyen}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            location.nhomSanPham === 'Chè OCOP' ? 'bg-green-100 text-green-800' :
                            location.nhomSanPham === 'Cây ăn quả' ? 'bg-yellow-100 text-yellow-800' :
                            location.nhomSanPham === 'Rau an toàn' ? 'bg-blue-100 text-blue-800' :
                            location.nhomSanPham === 'Cây công nghiệp' ? 'bg-purple-100 text-purple-800' :
                            location.nhomSanPham === 'Chăn nuôi' ? 'bg-red-100 text-red-800' :
                            location.nhomSanPham === 'Nông sản chế biến' ? 'bg-indigo-100 text-indigo-800' :
                            location.nhomSanPham === 'Thực phẩm sạch' ? 'bg-teal-100 text-teal-800' :
                            location.nhomSanPham === 'Nông sản truyền thống' ? 'bg-pink-100 text-pink-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {location.nhomSanPham}
                          </span>
                        </td>
                        <td className="px-4 lg:px-6 py-4">
                          <div className="text-sm text-gray-900">{location.diaChi}</div>
                          <div className="text-sm text-gray-500">{location.gioMoCua}</div>
                        </td>
                        <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex text-yellow-400">
                              {(() => {
                                const stars = parseInt(location.xepHang);
                                return '★'.repeat(stars) + '☆'.repeat(5 - stars);
                              })()}
                            </div>
                            <span className="ml-2 text-sm text-gray-500">{location.xepHang}</span>
                          </div>
                        </td>
                        <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="truncate max-w-[120px] lg:max-w-[150px]">{location.lienHe}</div>
                          <div className="font-medium">{location.soDienThoai}</div>
                        </td>
                        <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-3">
                            <button
                              onClick={() => handleEdit(location)}
                              disabled={loading}
                              className="text-blue-600 hover:text-blue-900 flex items-center transition-colors disabled:opacity-50"
                            >
                              <i className="ri-edit-line mr-1"></i>
                              Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteClick(location._id)}
                              disabled={loading}
                              className="text-red-600 hover:text-red-900 flex items-center transition-colors disabled:opacity-50"
                            >
                              <i className="ri-delete-bin-line mr-1"></i>
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal thêm/sửa */}
      {showForm && editingLocation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-lg md:rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-4 md:px-6 py-3 md:py-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-base md:text-lg font-semibold">
                {editingLocation._id ? 'Chỉnh sửa địa điểm' : 'Thêm địa điểm mới'}
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <i className="ri-close-line text-xl md:text-2xl"></i>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-3 md:p-6 space-y-3 md:space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên địa điểm *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingLocation.ten}
                    onChange={(e) => setEditingLocation({...editingLocation, ten: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                    placeholder="Nhập tên địa điểm"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nhóm sản phẩm *
                  </label>
                  <select
                    value={editingLocation.nhomSanPham}
                    onChange={(e) => setEditingLocation({...editingLocation, nhomSanPham: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                  >
                    <option value="Chè OCOP">Chè OCOP</option>
                    <option value="Cây ăn quả">Cây ăn quả</option>
                    <option value="Rau an toàn">Rau an toàn</option>
                    <option value="Cây công nghiệp">Cây công nghiệp</option>
                    <option value="Chăn nuôi">Chăn nuôi</option>
                    <option value="Nông sản chế biến">Nông sản chế biến</option>
                    <option value="Thực phẩm sạch">Thực phẩm sạch</option>
                    <option value="Nông sản truyền thống">Nông sản truyền thống</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sản phẩm tiêu biểu
                  </label>
                  <input
                    type="text"
                    value={editingLocation.sanPhamTieuBieu}
                    onChange={(e) => setEditingLocation({...editingLocation, sanPhamTieuBieu: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                    placeholder="Nhập sản phẩm tiêu biểu"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Xếp hạng *
                  </label>
                  <select
                    value={editingLocation.xepHang}
                    onChange={(e) => setEditingLocation({...editingLocation, xepHang: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                  >
                    <option value="5 sao">5 sao</option>
                    <option value="4 sao">4 sao</option>
                    <option value="3 sao">3 sao</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Địa chỉ *
                </label>
                <input
                  type="text"
                  required
                  value={editingLocation.diaChi}
                  onChange={(e) => setEditingLocation({...editingLocation, diaChi: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                  placeholder="Nhập địa chỉ chi tiết"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email liên hệ
                  </label>
                  <input
                    type="email"
                    value={editingLocation.lienHe}
                    onChange={(e) => setEditingLocation({...editingLocation, lienHe: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                    placeholder="example@gmail.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={editingLocation.soDienThoai}
                    onChange={(e) => setEditingLocation({...editingLocation, soDienThoai: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                    placeholder="0208 3858 112"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giờ mở cửa *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingLocation.gioMoCua}
                    onChange={(e) => setEditingLocation({...editingLocation, gioMoCua: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                    placeholder="08:00 – 17:00"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vĩ độ *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    required
                    value={editingLocation.lat}
                    onChange={(e) => setEditingLocation({...editingLocation, lat: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                    placeholder="21.545"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kinh độ *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    required
                    value={editingLocation.lng}
                    onChange={(e) => setEditingLocation({...editingLocation, lng: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                    placeholder="105.785"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Huyện/TP *
                  </label>
                  <select
                    value={editingLocation.huyen}
                    onChange={(e) => setEditingLocation({...editingLocation, huyen: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                  >
                    <option value="">Chọn huyện/TP</option>
                    <option value="tp-thai-nguyen">TP. Thái Nguyên</option>
                    <option value="dai-tu">Huyện Đại Từ</option>
                    <option value="dinh-hoa">Huyện Định Hóa</option>
                    <option value="dong-hy">Huyện Đồng Hỷ</option>
                    <option value="phu-binh">Huyện Phú Bình</option>
                    <option value="phu-luong">Huyện Phú Lương</option>
                    <option value="pho-yen">Huyện Phổ Yên</option>
                    <option value="song-cong">Thành phố Sông Công</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL hình ảnh
                </label>
                <input
                  type="url"
                  value={editingLocation.image}
                  onChange={(e) => setEditingLocation({...editingLocation, image: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                  placeholder="https://picsum.photos/seed/location/600/400"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Để trống để sử dụng ảnh mặc định
                </p>
              </div>
              
              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm md:text-base"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-3 md:px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block"></div>
                      Đang xử lý...
                    </>
                  ) : editingLocation._id ? (
                    <>
                      <i className="ri-save-line mr-1"></i>
                      Cập nhật
                    </>
                  ) : (
                    <>
                      <i className="ri-add-line mr-1"></i>
                      Thêm mới
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-lg md:rounded-xl shadow-2xl w-full max-w-md">
            <div className="px-4 md:px-6 py-3 md:py-4 border-b">
              <h3 className="text-base md:text-lg font-semibold text-gray-800">Xác nhận xóa</h3>
            </div>
            
            <div className="p-4 md:p-6">
              <div className="flex items-center mb-4">
                <div className="mr-3 p-2 bg-red-100 rounded-full">
                  <i className="ri-error-warning-line text-lg md:text-xl text-red-600"></i>
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm md:text-base">Bạn có chắc chắn muốn xóa địa điểm này?</p>
                  <p className="text-xs md:text-sm text-gray-500 mt-1">Hành động này không thể hoàn tác.</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setLocationToDelete(null);
                  }}
                  className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm md:text-base"
                >
                  <i className="ri-close-line mr-1"></i>
                  Không
                </button>
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="px-3 md:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 text-sm md:text-base"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block"></div>
                      Đang xóa...
                    </>
                  ) : (
                    <>
                      <i className="ri-check-line mr-1"></i>
                      Có, xóa ngay
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Manager;