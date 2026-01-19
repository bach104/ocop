import React, { useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Star, ExternalLink, X, Navigation, RefreshCw, AlertCircle } from 'lucide-react';
import StoreMap from '../components/StoreMap';
import { useSearch } from '../contexts/SearchContext';

const Home: React.FC = () => {
  const {
    filteredStores,
    allStores,
    isLoading,
    selectedStore,
    setSelectedStore,
    handleClearFilters,
    refreshStores,
    error,
    searchQuery,
    selectedDistrict,
    connectionStatus
  } = useSearch();

  // Log thông tin để debug
  useEffect(() => {
    console.log('🏠 Home Component - Store Data:', {
      allStoresCount: allStores.length,
      filteredCount: filteredStores.length,
      isLoading,
      selectedStore: selectedStore?.ten || 'null',
      error,
      searchQuery,
      selectedDistrict,
      connectionStatus
    });
    
    // Debug: Kiểm tra điều kiện hiển thị form
    console.log('📋 Form display condition:', selectedStore ? `SHOW form for "${selectedStore.ten}"` : 'HIDE form (no store selected)');
  }, [allStores, filteredStores, isLoading, selectedStore, error, searchQuery, selectedDistrict, connectionStatus]);

  // Xử lý lỗi ảnh
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>, storeId: string) => {
    e.currentTarget.src = `https://picsum.photos/seed/${storeId}/80/80`;
  };

  const handleStoreImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>, storeId: string) => {
    e.currentTarget.src = `https://picsum.photos/seed/${storeId}/400/200`;
  };

  // Hàm lấy số sao từ xếp hạng
  const getStarCount = (xepHang: string): number => {
    if (xepHang.includes('5')) return 5;
    if (xepHang.includes('4')) return 4;
    if (xepHang.includes('3')) return 3;
    if (xepHang.includes('2')) return 2;
    if (xepHang.includes('1')) return 1;
    return 3; // Mặc định 3 sao
  };

  // Hiển thị trạng thái tải ban đầu
  if (connectionStatus === 'loading' && allStores.length === 0) {
    return (
      <div className="flex flex-col h-screen bg-gray-50 items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#2D5A27] mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Đang tải dữ liệu...</h2>
          <p className="text-gray-500 text-center max-w-md">
            Đang kết nối với server để lấy thông tin các điểm OCOP
          </p>
        </div>
      </div>
    );
  }

  // Hiển thị lỗi kết nối
  if (connectionStatus === 'error' && allStores.length === 0) {
    return (
      <div className="flex flex-col h-screen bg-gray-50 items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Không thể kết nối</h2>
            <p className="text-gray-500 mb-6">
              Không thể tải dữ liệu từ server. Vui lòng kiểm tra:
            </p>
            <ul className="text-left text-gray-600 mb-6 space-y-2">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                Backend server có đang chạy không?
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                Địa chỉ API có đúng không? (http://localhost:5000)
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                CORS đã được cấu hình đúng chưa?
              </li>
            </ul>
            <button
              onClick={refreshStores}
              className="w-full bg-[#2D5A27] hover:bg-[#1e3d1a] text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Thử kết nối lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Hàm xử lý khi click refresh - reset về trạng thái ban đầu
  const handleRefreshClick = async () => {
    console.log('🔄 Refresh button clicked');
    
    // Reset selectedStore về null ngay lập tức (cho UX tốt hơn)
    setSelectedStore(null);
    
    // Sau đó gọi refreshStores để reload dữ liệu
    await refreshStores();
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 m-4 rounded-lg shadow-sm">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
            <div className="flex-1">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
            <button
              onClick={handleRefreshClick}
              disabled={isLoading}
              className="ml-3 px-3 py-1 bg-red-100 text-red-700 text-sm rounded-md hover:bg-red-200 transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
              Thử lại
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Left Panel - Store List */}
        <section className="w-full md:w-[350px] lg:w-[420px] bg-white border-r border-gray-200 flex flex-col h-full z-10">
          {/* Panel Header */}
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <div>
              <h2 className="font-semibold text-gray-700">
                {searchQuery || selectedDistrict !== 'all' ? (
                  <>Tìm thấy <span className="text-[#2D5A27] font-bold">{filteredStores.length}</span> điểm OCOP</>
                ) : (
                  <>Tổng cộng <span className="text-[#2D5A27] font-bold">{allStores.length}</span> điểm OCOP</>
                )}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {searchQuery || selectedDistrict !== 'all' ? 'Kết quả tìm kiếm' : 'Tất cả địa điểm'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefreshClick}
                disabled={isLoading}
                className="p-2 text-gray-500 hover:text-[#2D5A27] hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                title="Làm mới dữ liệu và reset về trạng thái ban đầu"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              {(searchQuery || selectedDistrict !== 'all') && (
                <button
                  onClick={handleClearFilters}
                  className="text-xs text-[#2D5A27] hover:underline font-medium"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          </div>

          {/* Store List */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2D5A27] mx-auto mb-3"></div>
                <p className="text-gray-600">Đang tải dữ liệu...</p>
                <p className="text-xs text-gray-500 mt-1">Vui lòng đợi trong giây lát</p>
              </div>
            ) : filteredStores.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {filteredStores.map((store) => {
                  const starCount = getStarCount(store.xepHang);
                  
                  return (
                    <div
                      key={store.id}
                      onClick={() => {
                        console.log('📍 Clicked store:', store.ten);
                        setSelectedStore(store);
                      }}
                      className={`p-4 cursor-pointer transition-all hover:bg-gray-50 flex gap-4 ${selectedStore?.id === store.id ? 'bg-green-50 border-l-4 border-[#2D5A27]' : 'border-l-4 border-transparent'}`}
                    >
                      <div className="relative">
                        <img
                          src={store.image}
                          alt={store.ten}
                          className="w-20 h-20 rounded object-cover flex-shrink-0 shadow-sm"
                          onError={(e) => handleImageError(e, store.id)}
                        />
                        <div className="absolute -top-1 -right-1 bg-[#D4AF37] w-5 h-5 rounded-full border border-white flex items-center justify-center">
                          <span className="text-[10px] font-bold text-white">
                            {starCount}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className={`font-bold text-[15px] leading-tight mb-1 ${selectedStore?.id === store.id ? 'text-[#2D5A27]' : 'text-gray-900'}`}>
                          {store.ten}
                        </h3>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-green-100 text-[#2D5A27] text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            {store.nhomSanPham}
                          </span>
                          <div className="flex items-center text-[#D4AF37]">
                            <Star className="w-3 h-3 fill-current" />
                            <span className="text-[11px] font-medium ml-1">{store.xepHang}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-1 italic">
                          {store.sanPhamTieuBieu}
                        </p>
                        <div className="flex items-start gap-1 text-xs text-gray-600 mb-2">
                          <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-gray-400" />
                          <span className="line-clamp-2">{store.diaChi}</span>
                        </div>
                        <p>
                          <a 
                            href={`https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#2D5A27] text-xs font-semibold w-20 flex items-center gap-1 hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-3 h-3" />
                            Chỉ đường
                          </a>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : allStores.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600 mb-2">Không có dữ liệu điểm OCOP</p>
                <p className="text-sm text-gray-500 mb-4">
                  Server không có dữ liệu hoặc chưa được thêm địa điểm nào.
                </p>
                <button 
                  onClick={handleRefreshClick}
                  className="px-4 py-2 bg-[#2D5A27] text-white text-sm rounded-lg hover:bg-[#1e3d1a] transition-colors"
                >
                  Thử lại
                </button>
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600 mb-2">Không tìm thấy điểm OCOP phù hợp</p>
                <p className="text-sm text-gray-500 mb-4">
                  Hãy thử điều chỉnh bộ lọc hoặc tìm kiếm với từ khóa khác
                </p>
                <button 
                  onClick={handleClearFilters}
                  className="px-4 py-2 bg-[#2D5A27] text-white text-sm rounded-lg hover:bg-[#1e3d1a] transition-colors"
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Section - Map */}
        <section className="flex-1 relative h-[400px] md:h-full bg-gray-200">
          {allStores.length > 0 ? (
            <>
              <StoreMap 
                stores={filteredStores.length > 0 ? filteredStores : allStores} 
                selectedStore={selectedStore} 
                onSelectStore={setSelectedStore} 
              />
              
              {/* Floating Store Info Card - CHỈ HIỆN KHI CÓ selectedStore */}
              {selectedStore && (
                <div className="absolute bottom-6 left-6 right-6 md:left-auto md:right-6 md:top-6 md:bottom-auto md:w-80 bg-white rounded-xl shadow-2xl z-[1000] border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                  {/* Close Button */}
                  <button 
                    onClick={() => {
                      console.log('❌ Closing store info card');
                      setSelectedStore(null);
                    }}
                    className="absolute right-2 top-2 p-1.5 bg-black/30 hover:bg-black/50 text-white rounded-full transition-colors z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  
                  {/* Store Image */}
                  <div className="relative">
                    <img 
                      src={selectedStore.image} 
                      alt={selectedStore.ten} 
                      className="w-full h-40 object-cover"
                      onError={(e) => handleStoreImageError(e, selectedStore.id)}
                    />
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                      {selectedStore.nhomSanPham}
                    </div>
                  </div>
                  
                  {/* Store Details */}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center text-[#D4AF37]">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3.5 h-3.5 ${i < getStarCount(selectedStore.xepHang) ? 'fill-current' : 'text-gray-200'}`} 
                          />
                        ))}
                        <span className="text-xs font-bold ml-1">{selectedStore.xepHang}</span>
                      </div>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {selectedStore.huyen}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-lg text-[#2D5A27] mb-1">{selectedStore.ten}</h3>
                    <p className="text-sm text-gray-600 font-medium mb-3">
                      {selectedStore.sanPhamTieuBieu}
                    </p>
                    
                    {/* Store Info */}
                    <div className="space-y-2 text-sm text-gray-600 mb-4 border-t border-gray-100 pt-3">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#2D5A27] flex-shrink-0 mt-0.5" />
                        <span>{selectedStore.diaChi}</span>
                      </div>
                      
                      {selectedStore.soDienThoai && selectedStore.soDienThoai !== 'Chưa có số điện thoại' && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-[#2D5A27]" />
                          <span>{selectedStore.soDienThoai}</span>
                        </div>
                      )}
                      
                      {selectedStore.lienHe && selectedStore.lienHe !== 'Chưa có thông tin' && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-[#2D5A27] flex-shrink-0" />
                          <a 
                            href={`mailto:${selectedStore.lienHe}`}
                            className="text-blue-600 hover:underline hover:text-blue-800 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {selectedStore.lienHe}
                          </a>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#2D5A27]" />
                        <span>{selectedStore.gioMoCua}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <a 
                        href={`https://www.google.com/maps/dir/?api=1&destination=${selectedStore.lat},${selectedStore.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-[#2D5A27] hover:bg-[#1e3d1a] text-white py-3 rounded-lg flex items-center justify-center gap-2 font-bold transition-all shadow-md shadow-green-900/20"
                      >
                        <Navigation className="w-4 h-4" />
                        Chỉ đường
                      </a>
                      
                      {selectedStore.soDienThoai && selectedStore.soDienThoai !== 'Chưa có số điện thoại' && (
                        <a 
                          href={`tel:${selectedStore.soDienThoai.replace(/\s+/g, '')}`}
                          className="px-4 py-3 border border-[#2D5A27] text-[#2D5A27] rounded-lg hover:bg-green-50 transition-colors flex items-center justify-center"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <div className="text-center">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Chưa có dữ liệu địa điểm</p>
              </div>
            </div>
          )}

          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-black/10 flex items-center justify-center z-10">
              <div className="bg-white p-4 rounded-lg shadow-lg flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#2D5A27]"></div>
                <span className="text-gray-700">Đang tải bản đồ...</span>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Home;