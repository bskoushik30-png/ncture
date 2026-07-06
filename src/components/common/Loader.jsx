import React from 'react';
import { CircularProgress, Stack, Typography } from '@mui/material';

function Loader({ label = 'Loading data' }) {
  return (
    <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ py: 8 }}>
      <CircularProgress aria-label="Loading" />
      <Typography color="text.secondary">{label}</Typography>
    </Stack>
  );
}

export default React.memo(Loader);
