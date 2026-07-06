import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  logs: [
    { id: 1, actor: 'Aditi Sharma', type: 'User activity', action: 'Approved procurement request PR-1042', time: '2026-07-04T09:10:00Z' },
    { id: 2, actor: 'System', type: 'System activity', action: 'Scheduled compliance scan completed', time: '2026-07-04T08:40:00Z' },
    { id: 3, actor: 'Raj Mehta', type: 'User activity', action: 'Updated vendor risk questionnaire', time: '2026-07-04T08:05:00Z' },
  ],
  loading: false,
  error: null,
};

const auditSlice = createSlice({
  name: 'audit',
  initialState,
  reducers: {
    setAuditLoading(state, action) {
      state.loading = action.payload;
    },
    setAuditError(state, action) {
      state.error = action.payload;
    },
    clearAuditError(state) {
      state.error = null;
    },
  },
});

export const { setAuditLoading, setAuditError, clearAuditError } = auditSlice.actions;
export default auditSlice.reducer;
