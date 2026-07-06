import React from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';

function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={2}
      sx={{
        py: 8,
        textAlign: 'center',
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 4,
        px: 3,
      }}
    >
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          bgcolor: 'action.hover',
        }}
      />
      <Typography variant="h6">{title}</Typography>
      <Typography color="text.secondary" maxWidth={460}>
        {description}
      </Typography>
      {actionLabel ? (
        <Button variant="contained" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </Stack>
  );
}

export default React.memo(EmptyState);
