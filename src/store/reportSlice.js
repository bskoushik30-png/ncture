import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import reports from '../mocks/reports.json';
import reportService from '../services/reportService';

export const fetchReports = createAsyncThunk('reports/fetchReports', async (_, { rejectWithValue }) => {
  try {
    const response = await reportService.listReports();
    return response.data;
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to load reports.');
  }
});

const initialState = {
  reports,
  savedReports: [],
  filters: {
    type: 'All',
    dateRange: '30 Days',
    department: 'All',
  },
  loading: false,
  error: null,
};

const reportSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    setReportType(state, action) {
      state.filters.type = action.payload;
    },
    setReportDateRange(state, action) {
      state.filters.dateRange = action.payload;
    },
    setReportDepartment(state, action) {
      state.filters.department = action.payload;
    },
    saveReport(state, action) {
      state.savedReports.unshift({
        id: action.payload.id || `saved-report-${Date.now()}`,
        name: action.payload.name,
        filters: action.payload.filters,
        count: action.payload.count,
        createdAt: action.payload.createdAt || new Date().toISOString(),
      });
    },
    deleteSavedReport(state, action) {
      state.savedReports = state.savedReports.filter((report) => report.id !== action.payload);
    },
    setReportLoading(state, action) {
      state.loading = action.payload;
    },
    setReportError(state, action) {
      state.error = action.payload;
    },
    clearReportError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReports.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.loading = false;
        state.reports = action.payload;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load reports.';
      });
  },
});

export const {
  setReportType,
  setReportDateRange,
  setReportDepartment,
  saveReport,
  deleteSavedReport,
  setReportLoading,
  setReportError,
  clearReportError,
} = reportSlice.actions;
export default reportSlice.reducer;
