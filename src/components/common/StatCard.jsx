import { Paper, Stack, Typography } from '@mui/material';

export default function StatCard({ label, value, icon, helper }) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, height: '100%' }}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Typography color="text.secondary" variant="body2">
            {label}
          </Typography>
          {icon}
        </Stack>
        <Typography variant="h4" fontWeight={800}>
          {value}
        </Typography>
        {helper ? (
          <Typography variant="body2" color="text.secondary">
            {helper}
          </Typography>
        ) : null}
      </Stack>
    </Paper>
  );
}
