import reducer, {
  setProcurementSearch,
  setProcurementStatus,
  setProcurementPriority,
  setProcurementSort,
  setSelectedRequest,
  addProcurementRequest,
  addRequestComment,
  recordRequestDecision,
  applyApprovalAction,
  setProcurementLoading,
  setProcurementError,
  clearProcurementError,
  fetchProcurementRequests,
} from './procurementSlice';

describe('procurement slice', () => {
  const initialState = {
    items: [
      {
        id: 'PR-1001',
        title: 'Laptop',
        requester: 'John',
        department: 'IT',
        amount: 1000,
        status: 'Pending',
        priority: 'Medium',
        submittedAt: '2026-07-04T09:15:00Z',
        approvalHistory: [],
        comments: [],
        attachments: [],
        auditLog: [],
      },
    ],
    selectedId: null,
    filters: {
      search: '',
      status: 'All',
      priority: 'All',
    },
    sortBy: 'submittedAt',
    sortDirection: 'desc',
    loading: false,
    error: null,
  };

  it('handles basic actions', () => {
    let state = reducer(initialState, setProcurementSearch('test'));
    state = reducer(state, setProcurementStatus('Approved'));
    state = reducer(state, setProcurementPriority('High'));
    state = reducer(state, setProcurementSort({ sortBy: 'amount', sortDirection: 'asc' }));
    state = reducer(state, setSelectedRequest('PR-1001'));
    state = reducer(state, setProcurementLoading(true));
    state = reducer(state, setProcurementError('Some error'));

    expect(state.filters.search).toBe('test');
    expect(state.filters.status).toBe('Approved');
    expect(state.filters.priority).toBe('High');
    expect(state.sortBy).toBe('amount');
    expect(state.sortDirection).toBe('asc');
    expect(state.selectedId).toBe('PR-1001');
    expect(state.loading).toBe(true);
    expect(state.error).toBe('Some error');

    state = reducer(state, clearProcurementError());
    expect(state.error).toBeNull();
  });

  it('handles addProcurementRequest', () => {
    const newRequest = { id: 'PR-1002', title: 'Monitor' };
    const state = reducer(initialState, addProcurementRequest(newRequest));
    expect(state.items[0]).toEqual(newRequest);
  });

  it('handles addRequestComment', () => {
    const state = reducer(initialState, addRequestComment({
      requestId: 'PR-1001',
      comment: { author: 'Alice', message: 'Hello' },
    }));
    expect(state.items[0].comments[0]).toEqual({ author: 'Alice', message: 'Hello' });
  });

  it('handles recordRequestDecision', () => {
    const state = reducer(initialState, recordRequestDecision({
      requestId: 'PR-1001',
      status: 'Approved',
      approver: 'Manager A',
      note: 'Looks good',
      step: 'Review',
      date: '2026-07-05T00:00:00Z',
    }));
    expect(state.items[0].status).toBe('Approved');
    expect(state.items[0].approvalHistory[0]).toEqual({
      step: 'Review',
      approver: 'Manager A',
      status: 'Approved',
      date: '2026-07-05T00:00:00Z',
      note: 'Looks good',
    });
    expect(state.items[0].auditLog[0]).toEqual({
      event: 'Approved',
      actor: 'Manager A',
      date: '2026-07-05T00:00:00Z',
    });
  });

  it('handles applyApprovalAction', () => {
    let state = reducer(initialState, applyApprovalAction({
      requestId: 'PR-1001',
      action: 'Delegate',
      actor: 'Manager A',
      note: 'Pass to B',
      delegateTo: 'Manager B',
      date: '2026-07-05T00:00:00Z',
    }));
    expect(state.items[0].status).toBe('Pending');
    expect(state.items[0].approvalHistory[0].note).toBe('Pass to B · Delegated to Manager B');

    state = reducer(initialState, applyApprovalAction({
      requestId: 'PR-1001',
      action: 'Approve',
      actor: 'Manager A',
      note: 'Approve note',
      date: '2026-07-05T00:00:00Z',
    }));
    expect(state.items[0].status).toBe('Approved');
  });

  it('handles fetchProcurementRequests async thunk actions', () => {
    let state = reducer(initialState, fetchProcurementRequests.pending());
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();

    const payload = [{ id: 'PR-1003', title: 'Laptop' }];
    state = reducer(state, fetchProcurementRequests.fulfilled(payload));
    expect(state.loading).toBe(false);
    expect(state.items).toEqual(payload);

    state = reducer(state, fetchProcurementRequests.rejected(null, '', '', 'Rejected message'));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Rejected message');
  });
});
