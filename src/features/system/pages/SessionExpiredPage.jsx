import { Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import GlassCard from '../../../components/common/GlassCard';

export default function SessionExpiredPage() {
  return (
    <GlassCard sx={{ maxWidth: 560, mx: 'auto', mt: 8 }}>
      <Stack spacing={2.5} alignItems="flex-start">
        <Typography variant="h5">Session expired</Typography>
        <Typography color="text.secondary">
          Your secure session timed out because the security lock preference is enabled. Please sign in again to continue.
        </Typography>
        <Button component={RouterLink} to="/login" variant="contained">
          Back to sign in
        </Button>
      </Stack>
    </GlassCard>
  );
}
