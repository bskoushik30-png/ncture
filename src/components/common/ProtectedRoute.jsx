import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { expireSession } from '../../features/auth/authSlice';
import { useAuth } from '../../hooks/useAuth';

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { isAuthenticated, sessionExpiresAt } = useAuth();
  const location = useLocation();
  const isExpired = Boolean(sessionExpiresAt && new Date(sessionExpiresAt).getTime() <= Date.now());

  useEffect(() => {
    if (isAuthenticated && isExpired) {
      dispatch(expireSession());
    }
  }, [dispatch, isAuthenticated, isExpired]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isExpired) {
    return <Navigate to="/session-expired" replace state={{ from: location }} />;
  }

  return children;
}
