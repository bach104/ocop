import React from 'react';

interface StatsCardsProps {
  locations: any[];
  loading: boolean;
  onAddNew: () => void;
  onShowStats?: () => void;
}

const StatsCards: React.FC<StatsCardsProps> = ({ locations, loading, onAddNew}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6 mb-6 md:mb-8">
      {/* Thẻ tổng địa điểm */}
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
      
      {/* Thẻ địa điểm 5 sao */}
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
      
      {/* Thẻ Chè OCOP */}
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
      
     
      
      {/* Thẻ thêm mới */}
      <div className="bg-white rounded-lg md:rounded-xl shadow p-4 md:p-6">
        <button
          onClick={onAddNew}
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
  );
};

export default StatsCards;