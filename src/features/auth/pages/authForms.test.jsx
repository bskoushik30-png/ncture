import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from './LoginPage';
import ForgotPasswordPage from './ForgotPasswordPage';
import { createTestStore } from '../../../test/utils';
import users from '../../../mocks/users.json';
import { getRoleHomePath } from '../../../utils/roleRouting';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('auth forms', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  it.each(users.map((account) => [account.role, account.email, account.password]))(
    'routes %s login to the correct home page',
    async (_, email, password) => {
      const user = userEvent.setup();
      const store = createTestStore();

      render(
        <Provider store={store}>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </Provider>,
      );

      await user.type(screen.getByLabelText('Business Email'), email);
      await user.type(screen.getByLabelText('Password'), password);
      await user.click(screen.getByRole('button', { name: 'Sign In' }));

      await waitFor(() => expect(store.getState().auth.isAuthenticated).toBe(true));
      expect(mockNavigate).toHaveBeenLastCalledWith(getRoleHomePath(users.find((item) => item.email === email).role), { replace: true });
    },
  );

  it('stores password reset email from the forgot password form', async () => {
    const user = userEvent.setup();
    const store = createTestStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ForgotPasswordPage />
        </MemoryRouter>
      </Provider>,
    );

    await user.type(screen.getByLabelText('Business Email'), 'team@egrcp.com');
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    expect(store.getState().auth.passwordResetEmail).toBe('team@egrcp.com');
    expect(screen.getByRole('alert')).toHaveTextContent('Password reset instructions have been prepared');
  });
});
