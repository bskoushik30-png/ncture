import reducer, { setRiskLoading, setRiskError, clearRiskError } from './riskSlice';

describe('risk slice', () => {
  const initialState = {
    dashboard: null,
    items: [],
    matrix: [],
    heatMap: [],
    loading: false,
    error: null,
  };

  it('updates loading and error state', () => {
    let state = reducer(initialState, setRiskLoading(true));
    state = reducer(state, setRiskError('Risk error'));

    expect(state.loading).toBe(true);
    expect(state.error).toBe('Risk error');

    state = reducer(state, clearRiskError());
    expect(state.error).toBeNull();
  });
});
