import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import { createTestStore } from '../../test/utils';

describe('route guards', () => {
  it('redirects unauthenticated users to login', () => {
    const store = createTestStore({
      auth: {
        user: null,
        token: null,
        isAuthenticated: false,
        passwordResetEmail: '',
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/secret']}>
          <Routes>
            <Route path="/secret" element={<ProtectedRoute><div>Secret</div></ProtectedRoute>} />
            <Route path="/login" element={<div>Login screen</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText('Login screen')).toBeInTheDocument();
  });

  it('redirects unauthorized roles to 403', () => {
    const store = createTestStore({
      auth: {
        user: { id: 1, name: 'Raj Mehta', role: 'Operations Manager' },
        token: 'token-1',
        isAuthenticated: true,
        passwordResetEmail: '',
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/risk']}>
          <Routes>
            <Route
              path="/risk"
              element={<RoleRoute allowedRoles={['Super Admin']}><div>Risk</div></RoleRoute>}
            />
            <Route path="/403" element={<div>Forbidden screen</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText('Forbidden screen')).toBeInTheDocument();
  });
});
