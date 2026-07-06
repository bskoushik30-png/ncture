import { createSlice } from '@reduxjs/toolkit';
import notifications from '../mocks/notifications.json';

const initialState = {
  items: notifications,
  unreadCount: notifications.filter((item) => !item.read).length,
  drawerOpen: false,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification(state, action) {
      const notification = {
        id: action.payload.id || `notification-${Date.now()}`,
        title: action.payload.title,
        message: action.payload.message,
        severity: action.payload.severity || 'info',
        time: action.payload.time || 'Just now',
        read: false,
      };
      state.items.unshift(notification);
      state.unreadCount += 1;
    },
    toggleNotificationDrawer(state) {
      state.drawerOpen = !state.drawerOpen;
    },
    closeNotificationDrawer(state) {
      state.drawerOpen = false;
    },
    markNotificationRead(state, action) {
      const item = state.items.find((notification) => notification.id === action.payload);
      if (item && !item.read) {
        item.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllNotificationsRead(state) {
      state.items.forEach((notification) => {
        notification.read = true;
      });
      state.unreadCount = 0;
    },
  },
});

export const {
  addNotification,
  toggleNotificationDrawer,
  closeNotificationDrawer,
  markNotificationRead,
  markAllNotificationsRead,
} = notificationSlice.actions;
export default notificationSlice.reducer;
