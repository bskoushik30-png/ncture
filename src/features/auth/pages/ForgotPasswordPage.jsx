import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import GlassCard from '../../../components/common/GlassCard';
import FormInput from '../../../components/common/FormInput';
import { forgotPasswordSchema } from '../../../utils/validators';
import { setPasswordResetEmail } from '../authSlice';

export default function ForgotPasswordPage() {
  const dispatch = useDispatch();
  const [successMessage, setSuccessMessage] = useState('');

  const { control, handleSubmit } = useForm({
    resolver: yupResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = (values) => {
    dispatch(setPasswordResetEmail(values.email));
    setSuccessMessage('Password reset instructions have been prepared for the provided email address.');
  };

  return (
    <GlassCard sx={{ maxWidth: 520, mx: 'auto' }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h5">Forgot password</Typography>
          <Typography color="text.secondary">
            Enter your email and we will prepare a reset flow.
          </Typography>
        </Box>
        {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <FormInput control={control} name="email" label="Business Email" autoComplete="email" />
          <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 2, py: 1.5 }}>
            Send Reset Link
          </Button>
        </Box>
        <Link component={RouterLink} to="/login" underline="hover">
          Back to login
        </Link>
      </Stack>
    </GlassCard>
  );
}
