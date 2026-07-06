import reducer, { setComplianceLoading, setComplianceError, clearComplianceError } from './complianceSlice';

describe('compliance slice', () => {
  const initialState = {
    violations: [],
    expiredCertificates: [],
    missingDocuments: [],
    timeline: [],
    loading: false,
    error: null,
  };

  it('updates loading and error state', () => {
    let state = reducer(initialState, setComplianceLoading(true));
    state = reducer(state, setComplianceError('Compliance error'));

    expect(state.loading).toBe(true);
    expect(state.error).toBe('Compliance error');

    state = reducer(state, clearComplianceError());
    expect(state.error).toBeNull();
  });
});
