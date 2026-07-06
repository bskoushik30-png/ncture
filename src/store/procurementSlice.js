import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import requests from '../mocks/requests.json';
import procurementService from '../services/procurementService';

export const fetchProcurementRequests = createAsyncThunk(
  'procurement/fetchRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await procurementService.listRequests();
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.message || 'Failed to load procurement requests.');
    }
  },
);

const initialState = {
  items: requests,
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

const ensureCollections = (request) => {
  request.approvalHistory ??= [];
  request.comments ??= [];
  request.attachments ??= [];
  request.auditLog ??= [];
};

const procurementSlice = createSlice({
  name: 'procurement',
  initialState,
  reducers: {
    setProcurementSearch(state, action) {
      state.filters.search = action.payload;
    },
    setProcurementStatus(state, action) {
      state.filters.status = action.payload;
    },
    setProcurementPriority(state, action) {
      state.filters.priority = action.payload;
    },
    setProcurementSort(state, action) {
      const { sortBy, sortDirection } = action.payload;
      state.sortBy = sortBy;
      state.sortDirection = sortDirection;
    },
    setSelectedRequest(state, action) {
      state.selectedId = action.payload;
    },
    addProcurementRequest(state, action) {
      state.items.unshift(action.payload);
    },
    addRequestComment(state, action) {
      const request = state.items.find((item) => item.id === action.payload.requestId);
      if (request) {
        ensureCollections(request);
        request.comments.unshift(action.payload.comment);
      }
    },
    recordRequestDecision(state, action) {
      const request = state.items.find((item) => item.id === action.payload.requestId);
      if (!request) {
        return;
      }

      ensureCollections(request);
      const decisionDate = action.payload.date || new Date().toISOString();
      const decision = {
        step: action.payload.step || 'Manager Review',
        approver: action.payload.approver || 'Current User',
        status: action.payload.status,
        date: decisionDate,
        note: action.payload.note || '',
      };

      request.status = action.payload.status;
      request.approvalHistory.unshift(decision);
      request.auditLog.unshift({
        event: action.payload.status,
        actor: action.payload.approver || 'Current User',
        date: decisionDate,
      });
    },
    applyApprovalAction(state, action) {
      const request = state.items.find((item) => item.id === action.payload.requestId);
      if (!request) {
        return;
      }

      ensureCollections(request);
      const actionToStatus = {
        Approve: 'Approved',
        Reject: 'Rejected',
        'Send Back': 'Pending',
        Delegate: 'Pending',
        Escalate: 'Escalated',
      };
      const decisionDate = action.payload.date || new Date().toISOString();
      const nextStatus = actionToStatus[action.payload.action] || request.status;
      const noteParts = [
        action.payload.note,
        action.payload.delegateTo ? `Delegated to ${action.payload.delegateTo}` : '',
      ].filter(Boolean);

      request.status = nextStatus;
      request.approvalHistory.unshift({
        step: action.payload.action === 'Delegate' ? 'Delegated Approval' : 'Approval Workbench',
        approver: action.payload.actor || 'Current User',
        status: nextStatus,
        date: decisionDate,
        note: noteParts.join(' · ') || `${action.payload.action} completed from Approval Workbench.`,
      });
      request.auditLog.unshift({
        event: action.payload.action,
        actor: action.payload.actor || 'Current User',
        date: decisionDate,
      });
    },
    setProcurementLoading(state, action) {
      state.loading = action.payload;
    },
    setProcurementError(state, action) {
      state.error = action.payload;
    },
    clearProcurementError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProcurementRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProcurementRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProcurementRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load procurement requests.';
      });
  },
});

export const {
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
} = procurementSlice.actions;
export default procurementSlice.reducer;
