import reducer, { setAuditLoading, setAuditError, clearAuditError } from './auditSlice';

describe('audit slice', () => {
  const initialState = {
    logs: [],
    loading: false,
    error: null,
  };

  it('updates loading and error state', () => {
    let state = reducer(initialState, setAuditLoading(true));
    state = reducer(state, setAuditError('Audit error'));

    expect(state.loading).toBe(true);
    expect(state.error).toBe('Audit error');

    state = reducer(state, clearAuditError());
    expect(state.error).toBeNull();
  });
});
