import { configureStore, combineReducers } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import authReducer from '../features/auth/authSlice';
import dashboardReducer from './dashboardSlice';
import notificationReducer from './notificationSlice';
import procurementReducer from './procurementSlice';
import vendorReducer from './vendorSlice';
import riskReducer from './riskSlice';
import complianceReducer from './complianceSlice';
import auditReducer from './auditSlice';
import reportReducer from './reportSlice';
import uiReducer from './uiSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  dashboard: dashboardReducer,
  notifications: notificationReducer,
  procurement: procurementReducer,
  vendors: vendorReducer,
  risk: riskReducer,
  compliance: complianceReducer,
  audit: auditReducer,
  reports: reportReducer,
  ui: uiReducer,
});

const persistConfig = {
  key: 'egrcp-root',
  storage,
  whitelist: ['auth', 'dashboard', 'notifications', 'procurement', 'vendors', 'risk', 'compliance', 'audit', 'reports', 'ui'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
