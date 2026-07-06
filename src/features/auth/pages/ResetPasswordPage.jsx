import { useEffect, useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import GlassCard from '../../../components/common/GlassCard';
import FormInput from '../../../components/common/FormInput';
import { resetPasswordSchema } from '../../../utils/validators';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');
  const [timerId, setTimerId] = useState(null);

  useEffect(() => () => {
    if (timerId) {
      clearTimeout(timerId);
    }
  }, [timerId]);

  const { control, handleSubmit } = useForm({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = () => {
    setSuccessMessage('Password reset successfully. You can sign in with the new credentials.');
    const id = window.setTimeout(() => navigate('/login'), 1500);
    setTimerId(id);
  };

  return (
    <GlassCard sx={{ maxWidth: 520, mx: 'auto' }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h5">Reset password</Typography>
          <Typography color="text.secondary">
            Choose a new secure password for your account.
          </Typography>
        </Box>
        {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <FormInput control={control} name="password" label="New Password" type="password" autoComplete="new-password" />
          <FormInput
            control={control}
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
          />
          <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 2, py: 1.5 }}>
            Reset Password
          </Button>
        </Box>
        <Link component={RouterLink} to="/login" underline="hover">
          Back to login
        </Link>
      </Stack>
    </GlassCard>
  );
}
