import React from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';

const toneColor = {
  primary: 'primary.main',
  secondary: 'secondary.main',
  success: 'success.main',
  warning: 'warning.main',
  error: 'error.main',
};

function KpiCard({ label, value, delta, trend = 'up', tone = 'primary' }) {
  const deltaColor = trend === 'down' ? 'error.main' : toneColor[tone] || 'text.primary';

  return (
    <Paper elevation={0} sx={{ p: 2.5, height: '100%' }}>
      <Stack spacing={1.5}>
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
        <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={2}>
          <Typography variant="h4" fontWeight={800}>
            {value}
          </Typography>
          <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: toneColor[tone] || 'primary.main' }} />
        </Stack>
        <Typography variant="body2" sx={{ color: deltaColor, fontWeight: 700 }}>
          {delta}
        </Typography>
      </Stack>
    </Paper>
  );
}

export default React.memo(KpiCard);
