import { createAsyncThunk } from '@reduxjs/toolkit';
import { getBaseUrl } from '../../../utils/baseURL';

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

export interface LocationsResponse {
  success: boolean;
  count: number;
  data: Location[];
}

export interface LocationResponse {
  success: boolean;
  data: Location;
  message?: string;
}

export interface ErrorResponse {
  success: boolean;
  message?: string;
  errors?: string[];
}

// Lấy token từ localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Lấy tất cả địa điểm
export const fetchLocations = createAsyncThunk<
  LocationsResponse,
  void,
  { rejectValue: ErrorResponse }
>('locations/fetchAll', async (_, { rejectWithValue }) => {
  try {
    console.log('Fetching locations from:', `${API_URL}/api/locations`);
    
    const response = await fetch(`${API_URL}/api/locations`);
    const data = await response.json();

    console.log('Locations response:', data);

    if (!response.ok) {
      return rejectWithValue(data);
    }

    return data;
  } catch (error: any) {
    console.error('Fetch locations error:', error);
    return rejectWithValue({
      success: false,
      message: error.message || 'Đã có lỗi xảy ra khi tải địa điểm',
    });
  }
});

// Lấy địa điểm theo ID
export const fetchLocationById = createAsyncThunk<
  LocationResponse,
  string,
  { rejectValue: ErrorResponse }
>('locations/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await fetch(`${API_URL}/api/locations/${id}`);
    const data = await response.json();

    if (!response.ok) {
      return rejectWithValue(data);
    }

    return data;
  } catch (error: any) {
    return rejectWithValue({
      success: false,
      message: error.message || 'Đã có lỗi xảy ra khi tải địa điểm',
    });
  }
});

// Tạo địa điểm mới
export const createLocation = createAsyncThunk<
  LocationResponse,
  Omit<Location, '_id'>,
  { rejectValue: ErrorResponse }
>('locations/create', async (locationData, { rejectWithValue }) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return rejectWithValue({
        success: false,
        message: 'Bạn cần đăng nhập để thực hiện thao tác này',
      });
    }

    console.log('Creating location:', locationData);
    console.log('Using token:', token.substring(0, 20) + '...');

    const response = await fetch(`${API_URL}/api/locations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(locationData),
    });

    const data = await response.json();
    console.log('Create location response:', data);

    if (!response.ok) {
      return rejectWithValue(data);
    }

    return data;
  } catch (error: any) {
    console.error('Create location error:', error);
    return rejectWithValue({
      success: false,
      message: error.message || 'Đã có lỗi xảy ra khi tạo địa điểm',
    });
  }
});

// Cập nhật địa điểm
export const updateLocation = createAsyncThunk<
  LocationResponse,
  { id: string; data: Partial<Location> },
  { rejectValue: ErrorResponse }
>('locations/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return rejectWithValue({
        success: false,
        message: 'Bạn cần đăng nhập để thực hiện thao tác này',
      });
    }

    console.log('Updating location:', id, data);

    const response = await fetch(`${API_URL}/api/locations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    console.log('Update location response:', result);

    if (!response.ok) {
      return rejectWithValue(result);
    }

    return result;
  } catch (error: any) {
    console.error('Update location error:', error);
    return rejectWithValue({
      success: false,
      message: error.message || 'Đã có lỗi xảy ra khi cập nhật địa điểm',
    });
  }
});

// Xóa địa điểm
export const deleteLocation = createAsyncThunk<
  { success: boolean; message: string; id: string },
  string,
  { rejectValue: ErrorResponse }
>('locations/delete', async (id, { rejectWithValue }) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return rejectWithValue({
        success: false,
        message: 'Bạn cần đăng nhập để thực hiện thao tác này',
      });
    }

    console.log('Deleting location:', id);

    const response = await fetch(`${API_URL}/api/locations/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();
    console.log('Delete location response:', result);

    if (!response.ok) {
      return rejectWithValue(result);
    }

    return { ...result, id };
  } catch (error: any) {
    console.error('Delete location error:', error);
    return rejectWithValue({
      success: false,
      message: error.message || 'Đã có lỗi xảy ra khi xóa địa điểm',
    });
  }
});