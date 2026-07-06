import { createSlice } from '@reduxjs/toolkit';
import riskData from '../mocks/riskData.json';

const initialState = {
  dashboard: riskData.dashboard,
  items: riskData.items,
  matrix: riskData.matrix,
  heatMap: riskData.heatMap,
  loading: false,
  error: null,
};

const riskSlice = createSlice({
  name: 'risk',
  initialState,
  reducers: {
    setRiskLoading(state, action) {
      state.loading = action.payload;
    },
    setRiskError(state, action) {
      state.error = action.payload;
    },
    clearRiskError(state) {
      state.error = null;
    },
  },
});

export const { setRiskLoading, setRiskError, clearRiskError } = riskSlice.actions;
export default riskSlice.reducer;
