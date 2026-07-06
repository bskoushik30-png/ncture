import React from 'react';
import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { FiX } from 'react-icons/fi';

function Modal({ open, title, onClose, children, maxWidth = 'sm', fullWidth = true }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth={fullWidth} aria-labelledby="modal-title">
      <DialogTitle id="modal-title" sx={{ pr: 6 }}>
        {title}
        <IconButton aria-label="Close dialog" onClick={onClose} sx={{ position: 'absolute', right: 12, top: 10 }}>
          <FiX />
        </IconButton>
      </DialogTitle>
      <DialogContent>{children}</DialogContent>
    </Dialog>
  );
}

export default React.memo(Modal);
