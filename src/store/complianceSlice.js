import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  violations: [
    { id: 1, control: 'Vendor due diligence', owner: 'Compliance', due: '2026-07-06', status: 'Open' },
    { id: 2, control: 'Renewal approvals', owner: 'Procurement', due: '2026-07-08', status: 'Closed' },
    { id: 3, control: 'Document retention', owner: 'Audit', due: '2026-07-10', status: 'Open' },
  ],
  expiredCertificates: [
    { id: 1, name: 'ISO 27001 certificate', vendor: 'Bluewave Tech', expiredOn: '2026-06-18' },
    { id: 2, name: 'SOC 2 report', vendor: 'Northstar Logistics', expiredOn: '2026-06-24' },
  ],
  missingDocuments: [
    { id: 1, name: 'Signed NDA', vendor: 'Vertex Systems' },
    { id: 2, name: 'Tax clearance', vendor: 'Prime Office Supplies' },
  ],
  timeline: [
    { month: 'Jan', score: 86 },
    { month: 'Feb', score: 87 },
    { month: 'Mar', score: 90 },
    { month: 'Apr', score: 91 },
    { month: 'May', score: 93 },
    { month: 'Jun', score: 95 },
  ],
  loading: false,
  error: null,
};

const complianceSlice = createSlice({
  name: 'compliance',
  initialState,
  reducers: {
    setComplianceLoading(state, action) {
      state.loading = action.payload;
    },
    setComplianceError(state, action) {
      state.error = action.payload;
    },
    clearComplianceError(state) {
      state.error = null;
    },
  },
});

export const { setComplianceLoading, setComplianceError, clearComplianceError } = complianceSlice.actions;
export default complianceSlice.reducer;
