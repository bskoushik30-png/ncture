import reducer, { toggleMode, toggleSidebar, setSidebarOpen, markNotificationsRead } from './uiSlice';

describe('ui slice', () => {
  it('toggles theme mode and sidebar state', () => {
    const first = reducer(undefined, toggleMode());
    expect(first.mode).toBe('dark');

    const second = reducer(first, toggleSidebar());
    expect(second.sidebarOpen).toBe(false);

    const third = reducer(second, setSidebarOpen(true));
    expect(third.sidebarOpen).toBe(true);
  });

  it('clears notification count', () => {
    const state = reducer(undefined, markNotificationsRead());
    expect(state.notifications).toBe(0);
  });
});
