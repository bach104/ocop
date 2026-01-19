import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  authChecked: boolean; 
}

const getStoredToken = () => {
  try {
    return localStorage.getItem('token');
  } catch (error) {
    console.error('Error reading token from localStorage:', error);
    return null;
  }
};

const getStoredUser = (): User | null => {
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      // Kiểm tra xem user có đủ thông tin không
      if (user && user.id && user.username && user.email && user.role) {
        return user;
      }
    }
  } catch (error) {
    console.error('Error reading user from localStorage:', error);
  }
  return null;
};

const token = getStoredToken();
const user = getStoredUser();

const initialState: AuthState = {
  user,
  token,
  loading: false,
  error: null,
  success: false,
  authChecked: false, // Bắt đầu là false
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      // Validate user data
      if (!action.payload.user.id) {
        console.error('User object missing id property:', action.payload.user);
        return;
      }

      state.user = action.payload.user;
      state.token = action.payload.token;
      state.success = true;
      state.error = null;
      
      // Lưu vào localStorage
      try {
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.success = false;
      state.error = null;
      state.authChecked = true; // Đánh dấu đã check auth
      
      // Xóa khỏi localStorage
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch (error) {
        console.error('Error removing from localStorage:', error);
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    setAuthChecked: (state, action: PayloadAction<boolean>) => {
      state.authChecked = action.payload;
    },
  },
});

export const { 
  setCredentials, 
  logout, 
  setLoading, 
  setError, 
  clearError,
  clearSuccess,
  setAuthChecked
} = authSlice.actions;

export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.loading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
export const selectAuthSuccess = (state: { auth: AuthState }) => state.auth.success;
export const selectIsAuthenticated = (state: { auth: AuthState }) => !!state.auth.token;
export const selectAuthChecked = (state: { auth: AuthState }) => state.auth.authChecked;

export default authSlice.reducer;