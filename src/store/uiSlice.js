import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  mode: 'light',
  sidebarOpen: true,
  notifications: 3,
  preferences: {
    emailAlerts: true,
    securityLock: true,
    sessionTimeoutMinutes: 30,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleMode(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action) {
      state.sidebarOpen = action.payload;
    },
    setPreference(state, action) {
      state.preferences ??= initialState.preferences;
      const { key, value } = action.payload;
      state.preferences[key] = value;
    },
    markNotificationsRead(state) {
      state.notifications = 0;
    },
  },
});

export const { toggleMode, toggleSidebar, setSidebarOpen, setPreference, markNotificationsRead } = uiSlice.actions;
export default uiSlice.reducer;
