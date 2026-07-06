import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import uiReducer from '../store/uiSlice';
import notificationReducer from '../store/notificationSlice';
import dashboardReducer from '../store/dashboardSlice';
import procurementReducer from '../store/procurementSlice';
import vendorReducer from '../store/vendorSlice';
import riskReducer from '../store/riskSlice';
import complianceReducer from '../store/complianceSlice';
import auditReducer from '../store/auditSlice';
import reportReducer from '../store/reportSlice';

export function createTestStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      notifications: notificationReducer,
      dashboard: dashboardReducer,
      procurement: procurementReducer,
      vendors: vendorReducer,
      risk: riskReducer,
      compliance: complianceReducer,
      audit: auditReducer,
      reports: reportReducer,
    },
    preloadedState,
  });
}

export function renderWithProviders(ui, { preloadedState, store = createTestStore(preloadedState), route = '/' } = {}) {
  const Wrapper = ({ children }) => (
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    </Provider>
  );

  return {
    store,
    ...render(ui, { wrapper: Wrapper }),
  };
}
