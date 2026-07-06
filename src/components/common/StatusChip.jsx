import React from 'react';
import { Chip } from '@mui/material';

const toneMap = {
  approved: 'success',
  success: 'success',
  pending: 'warning',
  warning: 'warning',
  rejected: 'error',
  error: 'error',
  info: 'info',
  draft: 'default',
};

function StatusChip({ status, size = 'small' }) {
  const tone = toneMap[String(status).toLowerCase()] || 'default';
  return <Chip label={status} color={tone} size={size} variant="outlined" />;
}

export default React.memo(StatusChip);
