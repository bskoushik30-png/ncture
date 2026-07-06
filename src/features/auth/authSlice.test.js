import reducer, { loginSuccess, logout, setPasswordResetEmail } from './authSlice';

describe('auth slice', () => {
  it('handles login and logout', () => {
    const loggedIn = reducer(
      undefined,
      loginSuccess({ user: { id: 1, name: 'Aditi Sharma' }, token: 'token-1' }),
    );

    expect(loggedIn.isAuthenticated).toBe(true);
    expect(loggedIn.user.name).toBe('Aditi Sharma');

    const loggedOut = reducer(loggedIn, logout());
    expect(loggedOut.isAuthenticated).toBe(false);
    expect(loggedOut.user).toBeNull();
  });

  it('stores reset email', () => {
    const state = reducer(undefined, setPasswordResetEmail('admin@egrcp.com'));
    expect(state.passwordResetEmail).toBe('admin@egrcp.com');
  });
});
