import reducer, {
  setReportType,
  setReportDateRange,
  setReportDepartment,
  saveReport,
  deleteSavedReport,
  setReportLoading,
  setReportError,
  clearReportError,
  fetchReports,
} from './reportSlice';

describe('report slice', () => {
  const initialState = {
    reports: [],
    savedReports: [],
    filters: {
      type: 'All',
      dateRange: '30 Days',
      department: 'All',
    },
    loading: false,
    error: null,
  };

  it('handles basic actions', () => {
    let state = reducer(initialState, setReportType('Procurement Report'));
    state = reducer(state, setReportDateRange('90 Days'));
    state = reducer(state, setReportDepartment('Finance'));
    state = reducer(state, setReportLoading(true));
    state = reducer(state, setReportError('Report error'));

    expect(state.filters.type).toBe('Procurement Report');
    expect(state.filters.dateRange).toBe('90 Days');
    expect(state.filters.department).toBe('Finance');
    expect(state.loading).toBe(true);
    expect(state.error).toBe('Report error');

    state = reducer(state, clearReportError());
    expect(state.error).toBeNull();
  });

  it('handles saveReport and deleteSavedReport', () => {
    let state = reducer(initialState, saveReport({
      id: 'saved-1',
      name: 'Custom Finance Report',
      filters: { type: 'All', dateRange: '7 Days', department: 'Finance' },
      count: 5,
      createdAt: '2026-07-05T00:00:00Z',
    }));

    expect(state.savedReports[0]).toEqual({
      id: 'saved-1',
      name: 'Custom Finance Report',
      filters: { type: 'All', dateRange: '7 Days', department: 'Finance' },
      count: 5,
      createdAt: '2026-07-05T00:00:00Z',
    });

    // Test default values in saveReport
    state = reducer(state, saveReport({
      name: 'Report 2',
      filters: {},
    }));
    expect(state.savedReports[0].id).toContain('saved-report-');

    state = reducer(state, deleteSavedReport('saved-1'));
    expect(state.savedReports.length).toBe(1);
    expect(state.savedReports[0].name).toBe('Report 2');
  });

  it('handles fetchReports async actions', () => {
    let state = reducer(initialState, fetchReports.pending());
    expect(state.loading).toBe(true);

    const payload = [{ id: 'REP-4001', title: 'Spend Analysis' }];
    state = reducer(state, fetchReports.fulfilled(payload));
    expect(state.loading).toBe(false);
    expect(state.reports).toEqual(payload);

    state = reducer(state, fetchReports.rejected(null, '', '', 'Reject message'));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Reject message');
  });
});
