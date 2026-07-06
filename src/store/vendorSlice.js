import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import vendors from '../mocks/vendors.json';
import vendorService from '../services/vendorService';

export const fetchVendors = createAsyncThunk('vendors/fetchVendors', async (_, { rejectWithValue }) => {
  try {
    const response = await vendorService.listVendors();
    return response.data;
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to load vendors.');
  }
});

const initialState = {
  items: vendors,
  selectedId: null,
  filters: {
    search: '',
    status: 'All',
    category: 'All',
  },
  loading: false,
  error: null,
};

const vendorSlice = createSlice({
  name: 'vendors',
  initialState,
  reducers: {
    setVendorSearch(state, action) {
      state.filters.search = action.payload;
    },
    setVendorStatus(state, action) {
      state.filters.status = action.payload;
    },
    setVendorCategory(state, action) {
      state.filters.category = action.payload;
    },
    setSelectedVendor(state, action) {
      state.selectedId = action.payload;
    },
    updateVendor(state, action) {
      const vendor = state.items.find((item) => item.id === action.payload.id);
      if (!vendor) {
        return;
      }

      const changedAt = action.payload.changedAt || new Date().toISOString();
      Object.assign(vendor, action.payload.changes);
      vendor.history ??= [];
      vendor.history.unshift({
        actor: action.payload.actor || 'Current User',
        event: 'Vendor profile updated',
        note: action.payload.note || 'Vendor details updated from Vendor Governance.',
        date: changedAt,
      });
    },
    setVendorLoading(state, action) {
      state.loading = action.payload;
    },
    setVendorError(state, action) {
      state.error = action.payload;
    },
    clearVendorError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendors.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchVendors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load vendors.';
      });
  },
});

export const {
  setVendorSearch,
  setVendorStatus,
  setVendorCategory,
  setSelectedVendor,
  updateVendor,
  setVendorLoading,
  setVendorError,
  clearVendorError,
} = vendorSlice.actions;
export default vendorSlice.reducer;
