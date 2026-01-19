import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  fetchLocations,
  fetchLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
  Location,
  LocationResponse,
  LocationsResponse,
} from './locationAPI';

interface LocationState {
  locations: Location[];
  currentLocation: Location | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  totalCount: number;
}

const initialState: LocationState = {
  locations: [],
  currentLocation: null,
  loading: false,
  error: null,
  success: false,
  totalCount: 0,
};

const locationSlice = createSlice({
  name: 'locations',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    setCurrentLocation: (state, action: PayloadAction<Location | null>) => {
      state.currentLocation = action.payload;
    },
    addLocation: (state, action: PayloadAction<Location>) => {
      state.locations.unshift(action.payload);
      state.totalCount += 1;
      state.success = true;
    },
    updateLocationInState: (state, action: PayloadAction<Location>) => {
      const index = state.locations.findIndex(
        (loc) => loc._id === action.payload._id
      );
      if (index !== -1) {
        state.locations[index] = action.payload;
      }
      state.success = true;
    },
    removeLocation: (state, action: PayloadAction<string>) => {
      state.locations = state.locations.filter(
        (loc) => loc._id !== action.payload
      );
      state.totalCount -= 1;
      state.success = true;
    },
    resetLocationState: () => initialState,
  },
  extraReducers: (builder) => {
    // Fetch all locations
    builder
      .addCase(fetchLocations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLocations.fulfilled, (state, action: PayloadAction<LocationsResponse>) => {
        state.loading = false;
        state.locations = action.payload.data;
        state.totalCount = action.payload.count;
        state.error = null;
      })
      .addCase(fetchLocations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Không thể tải danh sách địa điểm';
      });

    // Fetch location by ID
    builder
      .addCase(fetchLocationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLocationById.fulfilled, (state, action: PayloadAction<LocationResponse>) => {
        state.loading = false;
        state.currentLocation = action.payload.data;
        state.error = null;
      })
      .addCase(fetchLocationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Không thể tải thông tin địa điểm';
      });

    // Create location
    builder
      .addCase(createLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createLocation.fulfilled, (state, action: PayloadAction<LocationResponse>) => {
        state.loading = false;
        state.locations.unshift(action.payload.data);
        state.totalCount += 1;
        state.success = true;
        state.error = null;
      })
      .addCase(createLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Không thể tạo địa điểm';
        state.success = false;
      });

    // Update location
    builder
      .addCase(updateLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateLocation.fulfilled, (state, action: PayloadAction<LocationResponse>) => {
        state.loading = false;
        const index = state.locations.findIndex(
          (loc) => loc._id === action.payload.data._id
        );
        if (index !== -1) {
          state.locations[index] = action.payload.data;
        }
        if (state.currentLocation?._id === action.payload.data._id) {
          state.currentLocation = action.payload.data;
        }
        state.success = true;
        state.error = null;
      })
      .addCase(updateLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Không thể cập nhật địa điểm';
        state.success = false;
      });

    // Delete location
    builder
      .addCase(deleteLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(deleteLocation.fulfilled, (state, action) => {
        state.loading = false;
        state.locations = state.locations.filter(
          (loc) => loc._id !== action.payload.id
        );
        state.totalCount -= 1;
        if (state.currentLocation?._id === action.payload.id) {
          state.currentLocation = null;
        }
        state.success = true;
        state.error = null;
      })
      .addCase(deleteLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Không thể xóa địa điểm';
        state.success = false;
      });
  },
});

export const {
  clearError,
  clearSuccess,
  setCurrentLocation,
  addLocation,
  updateLocationInState,
  removeLocation,
  resetLocationState,
} = locationSlice.actions;

export default locationSlice.reducer;

// Selectors
export const selectAllLocations = (state: { locations: LocationState }) => state.locations.locations;
export const selectCurrentLocation = (state: { locations: LocationState }) => state.locations.currentLocation;
export const selectLocationLoading = (state: { locations: LocationState }) => state.locations.loading;
export const selectLocationError = (state: { locations: LocationState }) => state.locations.error;
export const selectLocationSuccess = (state: { locations: LocationState }) => state.locations.success;
export const selectLocationTotalCount = (state: { locations: LocationState }) => state.locations.totalCount;