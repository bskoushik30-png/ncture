import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createTestStore } from '../test/utils';
import { useAuth } from './useAuth';

describe('useAuth', () => {
  it('returns the auth slice state', () => {
    const store = createTestStore({
      auth: {
        user: { id: 1, name: 'Aditi Sharma', role: 'Super Admin' },
        token: 'token-1',
        isAuthenticated: true,
        passwordResetEmail: '',
      },
    });

    const wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user.name).toBe('Aditi Sharma');
  });
});
