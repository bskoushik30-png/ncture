import reducer, {
  setDashboardSearch,
  setDashboardStatus,
  setDashboardDepartment,
  setDashboardLoading,
  setDashboardError,
  clearDashboardError,
} from './dashboardSlice';

describe('dashboard slice', () => {
  it('updates filters and error state', () => {
    let state = reducer(undefined, setDashboardSearch('invoice'));
    state = reducer(state, setDashboardStatus('Open'));
    state = reducer(state, setDashboardDepartment('Finance'));
    state = reducer(state, setDashboardLoading(true));
    state = reducer(state, setDashboardError('Failed to load'));

    expect(state.filters.search).toBe('invoice');
    expect(state.filters.status).toBe('Open');
    expect(state.filters.department).toBe('Finance');
    expect(state.loading).toBe(true);
    expect(state.error).toBe('Failed to load');

    const cleared = reducer(state, clearDashboardError());
    expect(cleared.error).toBeNull();
  });
});
