import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getBaseUrl } from '../../../utils/baseURL';

interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

interface LoginRequest {
  account: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    id: string; // ĐÃ THÊM ID
    username?: string;
    name?: string;
    email: string;
    role: string;
    token: string;
  };
  errors?: string[];
}

interface VerifyResponse {
  success: boolean;
  message: string;
  data?: {
    id: string; // ĐÃ THÊM ID
    username: string;
    email: string;
    role: string;
  };
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${getBaseUrl()}/api/auth`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
        console.log('Setting Authorization header with token');
      } else {
        console.log('No token found for Authorization header');
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (credentials) => ({
        url: '/register',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response: AuthResponse) => {
        console.log('✅ Register API response:', response);
        return response;
      },
    }),
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/login',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response: AuthResponse) => {
        console.log('✅ Login API response:', response);
        return response;
      },
    }),
    verifyToken: builder.query<VerifyResponse, void>({
      query: () => ({
        url: '/verify',
        method: 'POST',
      }),
      transformResponse: (response: VerifyResponse) => {
        console.log('✅ Verify token API response:', response);
        return response;
      },
      transformErrorResponse: (error: any) => {
        console.log('❌ Verify token API error:', error);
        return error;
      }
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/logout',
        method: 'POST',
      }),
    }),
  }),
});

export const { 
  useRegisterMutation, 
  useLoginMutation,
  useVerifyTokenQuery,
  useLazyVerifyTokenQuery,
  useLogoutMutation
} = authApi;