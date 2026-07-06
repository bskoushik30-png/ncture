import React from 'react';
import { Button, DialogContentText, Stack } from '@mui/material';
import Modal from './Modal';

function ConfirmationDialog({
  open,
  title = 'Confirm action',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive = false,
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <Stack spacing={3} sx={{ pt: 1 }}>
        <DialogContentText>{description}</DialogContentText>
        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button onClick={onCancel}>{cancelLabel}</Button>
          <Button variant="contained" color={destructive ? 'error' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </Stack>
      </Stack>
    </Modal>
  );
}

export default React.memo(ConfirmationDialog);
