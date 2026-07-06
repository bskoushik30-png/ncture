import { Button, Container, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHomePath } from '../../utils/roleRouting';

export default function GlobalErrorFallback({ error, resetErrorBoundary }) {
  const { user } = useAuth();
  const homePath = getRoleHomePath(user?.role);

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Paper elevation={0} sx={{ p: 4, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Typography variant="h5" fontWeight={800}>
            Application error
          </Typography>
          <Typography color="text.secondary">
            {error?.message || 'The application encountered an unexpected error.'}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button variant="contained" onClick={resetErrorBoundary}>
              Try Again
            </Button>
            <Button component={RouterLink} to={homePath} variant="outlined" onClick={resetErrorBoundary}>
              Go to Home Page
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}
