import React from 'react';
import { Alert, Button, Stack, Typography } from '@mui/material';

function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <Alert
      severity="error"
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        ) : null
      }
    >
      <Stack spacing={0.5}>
        <Typography fontWeight={700}>{title}</Typography>
        {message ? <Typography variant="body2">{message}</Typography> : null}
      </Stack>
    </Alert>
  );
}

export default React.memo(ErrorState);
