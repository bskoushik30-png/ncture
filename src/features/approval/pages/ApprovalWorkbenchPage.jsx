import { useCallback, useMemo, useState } from 'react';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import ChartCard from '../../../components/common/ChartCard';
import EmptyState from '../../../components/common/EmptyState';
import KpiCard from '../../../components/common/KpiCard';
import PageHeader from '../../../components/common/PageHeader';
import StatusChip from '../../../components/common/StatusChip';
import { applyApprovalAction } from '../../../store/procurementSlice';
import { addNotification } from '../../../store/notificationSlice';
import { formatCurrency, formatDateTime } from '../../../utils/enterpriseFormatters';

const queues = ['Pending', 'Approved', 'Rejected', 'Escalated'];
const actions = ['Approve', 'Reject', 'Send Back', 'Delegate', 'Escalate'];

export default function ApprovalWorkbenchPage() {
  const dispatch = useDispatch();
  const requests = useSelector((state) => state.procurement.items);
  const user = useSelector((state) => state.auth.user);
  const [queue, setQueue] = useState('Pending');
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState('Approve');
  const [note, setNote] = useState('');
  const [delegateTo, setDelegateTo] = useState('');

  const counts = useMemo(
    () => Object.fromEntries(queues.map((status) => [status, requests.filter((item) => item.status === status).length])),
    [requests],
  );
  const visibleRequests = useMemo(() => requests.filter((item) => item.status === queue), [queue, requests]);

  const openAction = useCallback((request, nextAction) => {
    setSelected(request);
    setAction(nextAction);
    setNote('');
    setDelegateTo('');
  }, []);

  const closeAction = () => setSelected(null);

  const submitAction = () => {
    if (!selected || (action === 'Delegate' && !delegateTo.trim())) return;
    const actor = user?.name || 'Current User';
    dispatch(applyApprovalAction({
      requestId: selected.id,
      action,
      actor,
      note: note.trim(),
      delegateTo: delegateTo.trim(),
    }));
    dispatch(addNotification({
      id: `approval-${selected.id}-${Date.now()}`,
      title: `${action}: ${selected.id}`,
      message: `${actor} completed an approval action for ${selected.title}.`,
      severity: action === 'Reject' || action === 'Escalate' ? 'high' : 'info',
      time: 'Just now',
    }));
    closeAction();
  };

  return (
    <Stack spacing={3}>
      <PageHeader title="Approval Workbench" subtitle="Review, approve, reject, return, delegate, and escalate procurement requests." />
      <Grid container spacing={2.5}>
        {queues.map((status) => (
          <Grid item xs={12} sm={6} lg={3} key={status}>
            <KpiCard label={status} value={counts[status]} tone={status === 'Rejected' ? 'error' : status === 'Approved' ? 'success' : 'warning'} delta="Approval queue" />
          </Grid>
        ))}
      </Grid>
      <ChartCard title="Approval Queues" subtitle="Structured manager review workflow">
        <Tabs value={queue} onChange={(_, value) => setQueue(value)} variant="scrollable">
          {queues.map((status) => <Tab key={status} value={status} label={`${status} (${counts[status]})`} />)}
        </Tabs>
        <Stack spacing={1.5} sx={{ mt: 2 }}>
          {visibleRequests.length ? visibleRequests.map((request) => (
            <Box key={request.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
              <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Typography fontWeight={800}>{request.title}</Typography>
                    <StatusChip status={request.status} />
                    <Chip size="small" label={request.priority} variant="outlined" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {request.id} · {request.requester} · {request.department} · {formatCurrency(request.amount, request.currency)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Submitted {formatDateTime(request.submittedAt)}</Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                  <Button component={RouterLink} to={`/procurement/${request.id}`} size="small">View</Button>
                  {queue === 'Pending' || queue === 'Escalated' ? actions.map((item) => (
                    <Button key={item} size="small" variant={item === 'Approve' ? 'contained' : 'outlined'} color={item === 'Reject' ? 'error' : 'primary'} onClick={() => openAction(request, item)}>
                      {item}
                    </Button>
                  )) : null}
                </Stack>
              </Stack>
            </Box>
          )) : <EmptyState title={`No ${queue.toLowerCase()} requests`} description="This approval queue is currently clear." />}
        </Stack>
      </ChartCard>
      <Dialog open={Boolean(selected)} onClose={closeAction} fullWidth maxWidth="sm">
        <DialogTitle>{action} {selected?.id}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField select label="Action" value={action} onChange={(event) => setAction(event.target.value)}>
              {actions.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            {action === 'Delegate' ? <TextField required label="Delegate to" value={delegateTo} onChange={(event) => setDelegateTo(event.target.value)} /> : null}
            <TextField label="Decision note" multiline minRows={3} value={note} onChange={(event) => setNote(event.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAction}>Cancel</Button>
          <Button variant="contained" onClick={submitAction} disabled={action === 'Delegate' && !delegateTo.trim()}>Confirm</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

