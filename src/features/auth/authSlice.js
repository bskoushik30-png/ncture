import { createSlice } from '@reduxjs/toolkit';

const buildExpiry = (minutes = 30) => new Date(Date.now() + Number(minutes || 30) * 60 * 1000).toISOString();

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  sessionExpiresAt: null,
  passwordResetEmail: '',
  passwordOverrides: {},
  sessionHistory: [],
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.sessionExpiresAt = action.payload.sessionExpiresAt || buildExpiry(action.payload.sessionTimeoutMinutes);
      state.sessionHistory.unshift({
        event: 'Login',
        actor: action.payload.user?.email || action.payload.user?.name || 'Current User',
        date: new Date().toISOString(),
      });
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.sessionExpiresAt = null;
      state.passwordResetEmail = '';
    },
    expireSession(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.sessionExpiresAt = null;
      state.sessionHistory.unshift({
        event: 'Session expired',
        actor: 'Security lock',
        date: new Date().toISOString(),
      });
    },
    changePassword(state, action) {
      const email = action.payload.email?.toLowerCase();
      if (!email) {
        return;
      }
      state.passwordOverrides[email] = action.payload.password;
      state.sessionHistory.unshift({
        event: 'Password changed',
        actor: email,
        date: new Date().toISOString(),
      });
    },
    setPasswordResetEmail(state, action) {
      state.passwordResetEmail = action.payload;
    },
  },
});

export const { loginSuccess, logout, expireSession, changePassword, setPasswordResetEmail } = authSlice.actions;
export default authSlice.reducer;
