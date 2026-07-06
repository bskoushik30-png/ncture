import { Box, Button, Container, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { getRoleHomePath } from '../../../utils/roleRouting';

export default function ForbiddenPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const homePath = getRoleHomePath(user?.role);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at top left, rgba(37, 99, 235, 0.16), transparent 30%), linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={0} sx={{ p: 5, borderRadius: 5 }}>
          <Stack spacing={2.5}>
            <Typography variant="overline" color="primary" letterSpacing={3}>
              Access Restricted
            </Typography>
            <Typography variant="h3" fontWeight={800}>
              403
            </Typography>
            <Typography color="text.secondary">
              You do not have permission to access this module with your current role.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button variant="contained" onClick={() => navigate(-1)}>
                Go Back
              </Button>
              <Button component={RouterLink} to={homePath} variant="outlined">
                Back to Home Page
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
