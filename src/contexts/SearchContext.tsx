import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { Store } from '../types';
import locationService, { Location } from '../services/locationService';

interface SearchContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
  filteredStores: Store[];
  allStores: Store[];
  isLoading: boolean;
  selectedStore: Store | null;
  setSelectedStore: (store: Store | null) => void;
  handleSearch: () => Promise<void>;
  handleClearFilters: () => void;
  refreshStores: () => Promise<void>;
  error: string | null;
  connectionStatus: 'idle' | 'loading' | 'success' | 'error';
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

// Hàm chuẩn hóa chuỗi để so sánh (bỏ dấu, lowercase, bỏ khoảng trắng)
const normalizeString = (str: string): string => {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Bỏ dấu
    .replace(/\s+/g, '') // Bỏ tất cả khoảng trắng
    .trim();
};

// Hàm kiểm tra chuỗi con không phân biệt hoa thường và dấu
const containsNormalized = (text: string, search: string): boolean => {
  if (!text || !search) return false;
  
  const normalizedText = normalizeString(text);
  const normalizedSearch = normalizeString(search);
  
  return normalizedText.includes(normalizedSearch);
};

// Hàm kiểm tra xem địa chỉ có chứa quận/huyện không
const addressContainsDistrict = (address: string, district: string): boolean => {
  if (!address || !district) return false;
  
  // Chuyển district name thành các dạng có thể xuất hiện trong địa chỉ
  const districtVariations = [
    district, // "Đại Từ"
    `huyện ${district}`, // "huyện Đại Từ"
    `Huyện ${district}`, // "Huyện Đại Từ"
    `quận ${district}`, // "quận Đại Từ"
    `tp. ${district}`, // "tp. Thái Nguyên"
    `TP. ${district}`, // "TP. Thái Nguyên"
  ];
  
  // Kiểm tra từng biến thể
  return districtVariations.some(variation => 
    containsNormalized(address, variation)
  );
};

// Chuyển đổi Location từ API sang Store type cho frontend
const convertLocationToStore = (location: Location): Store => {
  console.log('🔍 Converting location:', {
    id: location._id,
    huyen: location.huyen,
    normalizedHuyen: normalizeString(location.huyen || '')
  });
  
  return {
    id: location._id,
    ten: location.ten,
    nhomSanPham: location.nhomSanPham,
    sanPhamTieuBieu: location.sanPhamTieuBieu || 'Không có sản phẩm tiêu biểu',
    diaChi: location.diaChi,
    lat: location.lat,
    lng: location.lng,
    lienHe: location.lienHe || 'Chưa có thông tin',
    soDienThoai: location.soDienThoai || 'Chưa có số điện thoại',
    gioMoCua: location.gioMoCua || '08:00 – 17:00',
    xepHang: location.xepHang || '3 sao',
    image: location.image || `https://picsum.photos/seed/${location._id}/600/400`,
    huyen: location.huyen || 'Chưa xác định',
  };
};

export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [allStores, setAllStores] = useState<Store[]>([]);
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('loading');

  // Load tất cả địa điểm khi khởi động
  const loadAllStores = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      setConnectionStatus('loading');
      
      console.log('🔄 Loading all locations from API...');
      const locations = await locationService.getAllLocations();
      console.log('✅ Locations loaded:', locations.length);
      
      // Debug: Hiển thị tất cả giá trị huyen từ API
      const uniqueHuyenValues = [...new Set(locations.map(l => l.huyen))];
      console.log('📊 Unique huyen values from API:', uniqueHuyenValues);
      
      const stores = locations.map(convertLocationToStore);
      setAllStores(stores);
      setFilteredStores(stores);
      setConnectionStatus('success');
      
      console.log('✅ Data loaded. No store selected.');
      
      return stores;
    } catch (err: any) {
      console.error('❌ Error loading stores:', err);
      const errorMessage = err.message || 'Không thể tải dữ liệu từ server. Vui lòng thử lại sau.';
      setError(errorMessage);
      setAllStores([]);
      setFilteredStores([]);
      setConnectionStatus('error');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Tải dữ liệu ban đầu khi component mount
  useEffect(() => {
    const initData = async () => {
      await loadAllStores();
    };
    
    initData();
    
    // Kiểm tra kết nối API mỗi 30 giây
    const interval = setInterval(async () => {
      if (connectionStatus === 'error') {
        console.log('🔄 Auto-retry connection...');
        await loadAllStores();
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Tự động search khi có thay đổi filter (debounce)
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (allStores.length === 0) return; // Chỉ search khi có dữ liệu
      
      performSearch();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery, selectedDistrict, allStores]);

  // Hàm search thực tế - SỬA LẠI để tìm kiếm tương đồng
  const performSearch = async () => {
    if (isLoading || allStores.length === 0) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔍 Performing search with:', { 
        searchQuery, 
        selectedDistrict,
        allStoresCount: allStores.length 
      });
      
      // Filter từ dữ liệu đã load
      let filtered = allStores;
      
      // 1. Filter by search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(store => 
          store.ten.toLowerCase().includes(query) ||
          store.nhomSanPham.toLowerCase().includes(query) ||
          store.sanPhamTieuBieu.toLowerCase().includes(query) ||
          store.diaChi.toLowerCase().includes(query) ||
          store.huyen.toLowerCase().includes(query)
        );
      }
      
      // 2. Filter by district - QUAN TRỌNG: Tìm kiếm tương đồng
      if (selectedDistrict !== 'all') {
        console.log('📍 Filtering by district:', selectedDistrict);
        
        const districtNameMap: Record<string, string> = {
          'tp-thai-nguyen': 'Thái Nguyên',
          'tp-song-cong': 'Sông Công',
          'tp-pho-yen': 'Phổ Yên',
          'dai-tu': 'Đại Từ',
          'dinh-hoa': 'Định Hóa',
          'dong-hy': 'Đồng Hỷ',
          'phu-binh': 'Phú Bình',
          'phu-luong': 'Phú Lương',
          'vo-nhai': 'Võ Nhai',
        };
        
        const districtName = districtNameMap[selectedDistrict] || selectedDistrict;
        
        console.log('🔍 Looking for district name:', districtName, 'from ID:', selectedDistrict);
        
        filtered = filtered.filter(store => {
          // Kiểm tra store.huyen có chứa districtName không
          const containsDistrict = addressContainsDistrict(store.huyen, districtName);
          
          // Debug từng store
          if (!containsDistrict && selectedDistrict !== 'all') {
            console.log('   ❌ Store does NOT match:', {
              name: store.ten,
              huyen: store.huyen,
              normalizedHuyen: normalizeString(store.huyen),
              districtName,
              normalizedDistrictName: normalizeString(districtName),
              containsDistrict
            });
          } else if (containsDistrict) {
            console.log('   ✅ Store MATCHES:', {
              name: store.ten,
              huyen: store.huyen,
              districtName
            });
          }
          
          return containsDistrict;
        });
        
        console.log('📊 District filter results:', {
          selectedDistrict,
          districtName,
          matchedCount: filtered.length,
          matchedStores: filtered.map(s => ({ name: s.ten, huyen: s.huyen }))
        });
      }
      
      console.log('✅ Search results:', {
        before: allStores.length,
        after: filtered.length,
        selectedDistrict
      });
      
      setFilteredStores(filtered);
      
      // Reset selected store nếu không còn trong kết quả
      if (selectedStore && !filtered.some(store => store.id === selectedStore.id)) {
        setSelectedStore(null);
      }
    } catch (err: any) {
      console.error('❌ Search error:', err);
      setError('Có lỗi xảy ra khi tìm kiếm. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    await performSearch();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedDistrict('all');
    setFilteredStores(allStores);
    setError(null);
    
    // CHỈ set selectedStore về null, KHÔNG chọn store đầu tiên!
    setSelectedStore(null);
  };

  const refreshStores = async () => {
    // RESET selectedStore về null trước khi refresh
    setSelectedStore(null);
    
    // Reset các filter
    setSearchQuery('');
    setSelectedDistrict('all');
    
    // Gọi loadAllStores để reload dữ liệu
    await loadAllStores();
  };

  const contextValue: SearchContextType = {
    searchQuery,
    setSearchQuery,
    selectedDistrict,
    setSelectedDistrict,
    filteredStores,
    allStores,
    isLoading,
    selectedStore,
    setSelectedStore,
    handleSearch,
    handleClearFilters,
    refreshStores,
    error,
    connectionStatus
  };

  return (
    <SearchContext.Provider value={contextValue}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};