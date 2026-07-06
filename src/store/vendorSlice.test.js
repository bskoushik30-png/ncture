import reducer, {
  setVendorSearch,
  setVendorStatus,
  setVendorCategory,
  setSelectedVendor,
  updateVendor,
  setVendorLoading,
  setVendorError,
  clearVendorError,
  fetchVendors,
} from './vendorSlice';

describe('vendor slice', () => {
  const initialState = {
    items: [
      {
        id: 'V-2001',
        name: 'Nexa Hardware',
        category: 'Technology',
        status: 'Active',
        contact: 'Priyanka Shah',
        email: 'priyanka@nexahardware.com',
        phone: '+1 212 555 0142',
        documents: ['W-9'],
        details: 'Primary supplier.',
        history: [],
      },
    ],
    selectedId: null,
    filters: {
      search: '',
      status: 'All',
      category: 'All',
    },
    loading: false,
    error: null,
  };

  it('handles basic actions', () => {
    let state = reducer(initialState, setVendorSearch('nexa'));
    state = reducer(state, setVendorStatus('Inactive'));
    state = reducer(state, setVendorCategory('Software'));
    state = reducer(state, setSelectedVendor('V-2001'));
    state = reducer(state, setVendorLoading(true));
    state = reducer(state, setVendorError('Vendor load error'));

    expect(state.filters.search).toBe('nexa');
    expect(state.filters.status).toBe('Inactive');
    expect(state.filters.category).toBe('Software');
    expect(state.selectedId).toBe('V-2001');
    expect(state.loading).toBe(true);
    expect(state.error).toBe('Vendor load error');

    state = reducer(state, clearVendorError());
    expect(state.error).toBeNull();
  });

  it('handles updateVendor', () => {
    const state = reducer(initialState, updateVendor({
      id: 'V-2001',
      changes: { category: 'Software', status: 'Inactive' },
      actor: 'Admin',
      note: 'Change sector',
      changedAt: '2026-07-05T12:00:00Z',
    }));

    const vendor = state.items.find(v => v.id === 'V-2001');
    expect(vendor.category).toBe('Software');
    expect(vendor.status).toBe('Inactive');
    expect(vendor.history[0]).toEqual({
      actor: 'Admin',
      event: 'Vendor profile updated',
      note: 'Change sector',
      date: '2026-07-05T12:00:00Z',
    });
  });

  it('handles fetchVendors async actions', () => {
    let state = reducer(initialState, fetchVendors.pending());
    expect(state.loading).toBe(true);

    const payload = [{ id: 'V-2002', name: 'Vendor 2' }];
    state = reducer(state, fetchVendors.fulfilled(payload));
    expect(state.loading).toBe(false);
    expect(state.items).toEqual(payload);

    state = reducer(state, fetchVendors.rejected(null, '', '', 'Reject message'));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Reject message');
  });
});
