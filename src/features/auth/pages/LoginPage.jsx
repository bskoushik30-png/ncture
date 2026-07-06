import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Alert,
  Box,
  Button,
  Divider,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import { FiLock, FiMail } from 'react-icons/fi';
import GlassCard from '../../../components/common/GlassCard';
import FormInput from '../../../components/common/FormInput';
import { loginSchema } from '../../../utils/validators';
import { getRoleHomePath } from '../../../utils/roleRouting';
import users from '../../../mocks/users.json';
import { loginSuccess } from '../authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const passwordOverrides = useSelector((state) => state.auth.passwordOverrides || {});
  const sessionTimeoutMinutes = useSelector((state) => state.ui.preferences?.sessionTimeoutMinutes || 30);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    const submittedEmail = values.email.toLowerCase();
    const matchedUser = users.find((user) => {
      const userEmail = user.email.toLowerCase();
      const expectedPassword = passwordOverrides[userEmail] || user.password;
      return userEmail === submittedEmail && expectedPassword === values.password;
    });

    if (!matchedUser) {
      setServerError('Invalid credentials. Use one of the seeded enterprise accounts listed in src/mocks/users.json, or the password you changed in Settings.');
      return;
    }

    dispatch(
      loginSuccess({
        user: {
          id: matchedUser.id,
          name: matchedUser.name,
          email: matchedUser.email,
          role: matchedUser.role,
        },
        token: `mock-token-${matchedUser.id}`,
        sessionTimeoutMinutes,
      }),
    );
    navigate(getRoleHomePath(matchedUser.role), { replace: true });
  };

  return (
    <GlassCard sx={{ maxWidth: 520, mx: 'auto' }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h5">Welcome back</Typography>
          <Typography color="text.secondary">
            Sign in to access the enterprise control center.
          </Typography>
        </Box>
        {serverError ? <Alert severity="error">{serverError}</Alert> : null}
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <FormInput control={control} name="email" label="Business Email" autoComplete="email" />
          <FormInput
            control={control}
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={isSubmitting}
            sx={{ mt: 2, py: 1.5 }}
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </Box>
        <Divider>or</Divider>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Link component={RouterLink} to="/forgot-password" underline="hover">
            Forgot Password
          </Link>
          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FiMail /> auth@egrcp.com
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FiLock /> Secure enterprise authentication foundation
        </Typography>
      </Stack>
    </GlassCard>
  );
}
