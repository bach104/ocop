import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  clearError,
  clearSuccess,
  selectAllLocations,
  selectLocationLoading,
  selectLocationError,
  selectLocationSuccess,
} from '../../redux/features/locations/locationSlice';
import { fetchLocations, deleteLocation } from '../../redux/features/locations/locationAPI';

// Import components
import ManagerHeader from './ManagerHeader';
import StatsCards from './StatsCards';
import LocationTable from './LocationTable';
import LocationList from './LocationList';
import LocationForm from './LocationForm';
import DeleteModal from './DeleteModal';
import StatsModal from './StatsModal';
import LoadingSpinner from './LoadingSpinner';
import ErrorNotification from './ErrorNotification';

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  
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

  const handleDeleteClick = (id: string) => {
    setLocationToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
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

  const handleFormClose = () => {
    setShowForm(false);
    setEditingLocation(null);
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setLocationToDelete(null);
  };

  const handleLogout = async () => {
    try {
      console.log('🚪 Đang đăng xuất...');
      await logout();
      console.log('✅ Đăng xuất thành công, chuyển hướng...');
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('❌ Lỗi khi đăng xuất:', error);
      navigate('/login', { replace: true });
    }
  };

  if (loading && locations.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ErrorNotification error={error} onClose={() => dispatch(clearError())} />
      
      <ManagerHeader 
        user={user}
        loading={loading}
        locations={locations}
        onRefresh={() => dispatch(fetchLocations())}
        onAddNew={handleAddNew}
        onLogout={handleLogout}
        isMobileMenuOpen={isMobileMenuOpen}
        onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      {/* Main Content */}
      <div className="px-3 sm:px-4 md:px-6 lg:px-8 py-4 md:py-6 lg:py-8">
        <StatsCards 
          locations={locations}
          loading={loading}
          onAddNew={handleAddNew}
          onShowStats={() => setShowStatsModal(true)}
        />

        {/* Locations List/Table */}
        <div className="bg-white shadow-lg md:shadow-xl rounded-lg md:rounded-xl overflow-hidden mt-6">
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
              <LocationList 
                locations={locations}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
              />
              <LocationTable 
                locations={locations}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
              />
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      {showForm && editingLocation && (
        <LocationForm 
          location={editingLocation}
          onClose={handleFormClose}
          loading={loading}
        />
      )}

      {showDeleteConfirm && (
        <DeleteModal 
          onCancel={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          loading={loading}
        />
      )}

      {/* Modal thống kê */}
      <StatsModal
        isOpen={showStatsModal}
        onClose={() => setShowStatsModal(false)}
        locations={locations}
      />
    </div>
  );
};

export default Manager;