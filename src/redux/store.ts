import { configureStore } from '@reduxjs/toolkit';
import { authApi } from './features/auth/authAPI';
import authReducer from './features/auth/authSlice';
import locationReducer from './features/locations/locationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    locations: locationReducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;