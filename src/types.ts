
export interface Store {
  id: string;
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

export type District = {
  id: string;
  name: string;
};

// Thêm interface cho auth
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  success: boolean;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  count?: number;
  data: T;
  message?: string;
  errors?: string[];
}