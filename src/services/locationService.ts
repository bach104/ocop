import { getBaseUrl } from '../utils/baseURL';

const API_URL = getBaseUrl();

export interface Location {
  _id: string;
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
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  count?: number;
  data: T;
  message?: string;
  errors?: string[];
}

class LocationService {
  // Lấy tất cả địa điểm
  async getAllLocations(): Promise<Location[]> {
    try {
      console.log('🌐 Fetching locations from:', `${API_URL}/api/locations`);
      
      const response = await fetch(`${API_URL}/api/locations`);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const data: ApiResponse<Location[]> = await response.json();
      
      console.log('✅ Locations API response:', {
        success: data.success,
        count: data.data?.length || 0,
        hasData: !!data.data
      });
      
      if (data.success && data.data) {
        return Array.isArray(data.data) ? data.data : [];
      }
      
      console.warn('⚠️ No locations data returned from API');
      return [];
    } catch (error: any) {
      console.error('❌ Error fetching locations:', error);
      throw new Error(`Không thể tải dữ liệu: ${error.message}`);
    }
  }

  // Tìm kiếm địa điểm
  async searchLocations(query: string, district: string): Promise<Location[]> {
    try {
      console.log('🔍 Searching with query:', { query, district });
      
      const allLocations = await this.getAllLocations();
      
      if (!query && district === 'all') {
        return allLocations;
      }
      
      const searchTerm = query.toLowerCase();
      
      return allLocations.filter(location => {
        const matchesSearch = 
          location.ten.toLowerCase().includes(searchTerm) ||
          location.nhomSanPham.toLowerCase().includes(searchTerm) ||
          (location.sanPhamTieuBieu && location.sanPhamTieuBieu.toLowerCase().includes(searchTerm)) ||
          location.diaChi.toLowerCase().includes(searchTerm);
        
        const matchesDistrict = district === 'all' || location.huyen === district;
        
        return matchesSearch && matchesDistrict;
      });
    } catch (error: any) {
      console.error('❌ Error searching locations:', error);
      throw error;
    }
  }

  // Lấy địa điểm theo ID
  async getLocationById(id: string): Promise<Location | null> {
    try {
      console.log('🌐 Fetching location by ID:', id);
      
      const response = await fetch(`${API_URL}/api/locations/${id}`);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const data: ApiResponse<Location> = await response.json();
      
      if (data.success && data.data) {
        return data.data;
      }
      return null;
    } catch (error) {
      console.error('❌ Error fetching location by ID:', error);
      return null;
    }
  }

  // Kiểm tra kết nối API
  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_URL}/`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) return false;
      
      const data = await response.json();
      return data.success === true;
    } catch (error) {
      console.error('❌ API connection check failed:', error);
      return false;
    }
  }

  // Ping API để kiểm tra kết nối
  async ping(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${API_URL}/`);
      const data = await response.json();
      
      return {
        success: data.success === true,
        message: data.message || 'API is running'
      };
    } catch (error: any) {
      return {
        success: false,
        message: `Cannot connect to API: ${error.message}`
      };
    }
  }
}

export default new LocationService();