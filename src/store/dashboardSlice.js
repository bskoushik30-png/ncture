import { createSlice } from '@reduxjs/toolkit';
import dashboard from '../mocks/dashboard.json';
import activities from '../mocks/activities.json';

const initialState = {
  summary: dashboard.kpis,
  charts: {
    monthlyProcurementTrend: dashboard.monthlyProcurementTrend,
    departmentSpending: dashboard.departmentSpending,
    riskDistribution: dashboard.riskDistribution,
    complianceTrend: dashboard.complianceTrend,
  },
  activities,
  quickActions: dashboard.quickActions,
  announcements: dashboard.announcements,
  upcomingTasks: dashboard.upcomingTasks,
  filters: {
    search: '',
    status: 'All',
    department: 'All',
  },
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setDashboardSearch(state, action) {
      state.filters.search = action.payload;
    },
    setDashboardStatus(state, action) {
      state.filters.status = action.payload;
    },
    setDashboardDepartment(state, action) {
      state.filters.department = action.payload;
    },
    setDashboardLoading(state, action) {
      state.loading = action.payload;
    },
    setDashboardError(state, action) {
      state.error = action.payload;
    },
    clearDashboardError(state) {
      state.error = null;
    },
  },
});

export const {
  setDashboardSearch,
  setDashboardStatus,
  setDashboardDepartment,
  setDashboardLoading,
  setDashboardError,
  clearDashboardError,
} = dashboardSlice.actions;
export default dashboardSlice.reducer;
