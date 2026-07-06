import reducer, {
  toggleNotificationDrawer,
  closeNotificationDrawer,
  markNotificationRead,
  markAllNotificationsRead,
} from './notificationSlice';

describe('notification slice', () => {
  it('opens and closes the drawer', () => {
    const opened = reducer(undefined, toggleNotificationDrawer());
    expect(opened.drawerOpen).toBe(true);

    const closed = reducer(opened, closeNotificationDrawer());
    expect(closed.drawerOpen).toBe(false);
  });

  it('marks notifications as read', () => {
    const state = reducer(undefined, markNotificationRead(1));
    expect(state.unreadCount).toBeLessThanOrEqual(2);

    const allRead = reducer(state, markAllNotificationsRead());
    expect(allRead.unreadCount).toBe(0);
    expect(allRead.items.every((item) => item.read)).toBe(true);
  });
});
