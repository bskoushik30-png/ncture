import React from 'react';
import { Paper, Stack, Typography } from '@mui/material';

function ChartCard({ title, subtitle, children, action }) {
  return (
    <Paper elevation={0} sx={{ p: 3, height: '100%' }}>
      <Stack spacing={2} sx={{ height: '100%' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Stack spacing={0.5}>
            <Typography variant="h6">{title}</Typography>
            {subtitle ? <Typography color="text.secondary">{subtitle}</Typography> : null}
          </Stack>
          {action}
        </Stack>
        {children}
      </Stack>
    </Paper>
  );
}

export default React.memo(ChartCard);
