import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import ChartCard from '../../../components/common/ChartCard';
import EmptyState from '../../../components/common/EmptyState';
import KpiCard from '../../../components/common/KpiCard';
import PageHeader from '../../../components/common/PageHeader';
import StatusChip from '../../../components/common/StatusChip';
import { addRequestComment, recordRequestDecision, setSelectedRequest } from '../../../store/procurementSlice';
import { formatCurrency, formatDateTime } from '../../../utils/enterpriseFormatters';
import { useAuth } from '../../../hooks/useAuth';

export default function ProcurementDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const request = useSelector((state) => state.procurement.items.find((item) => item.id === id));
  const [comment, setComment] = useState('');
  const [actionOpen, setActionOpen] = useState(false);
  const [decision, setDecision] = useState('Approved');
  const [decisionNote, setDecisionNote] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (request) {
      dispatch(setSelectedRequest(request.id));
    }
  }, [dispatch, request]);

  const approvalKpis = useMemo(() => {
    if (!request) return [];

    return [
      { label: 'Amount', value: formatCurrency(request.amount, request.currency), tone: 'primary', delta: request.priority },
      { label: 'Status', value: request.status, tone: request.status === 'Approved' ? 'success' : request.status === 'Rejected' ? 'error' : 'warning', delta: request.department },
      { label: 'Approvals', value: request.approvalHistory.length, tone: 'secondary', delta: 'Recorded steps' },
      { label: 'Attachments', value: request.attachments.length, tone: 'primary', delta: 'Uploaded files' },
    ];
  }, [request]);

  if (!request) {
    return <EmptyState title="Request not found" description="The selected request could not be located." actionLabel="Back to procurement" onAction={() => navigate('/procurement')} />;
  }

  const submitComment = () => {
    if (!comment.trim()) return;
    dispatch(
      addRequestComment({
        requestId: request.id,
        comment: { author: user?.name || 'Current User', message: comment.trim(), date: new Date().toISOString() },
      }),
    );
    setComment('');
  };

  const submitDecision = () => {
    dispatch(
      recordRequestDecision({
        requestId: request.id,
        status: decision,
        approver: user?.name || 'Current User',
        note: decisionNote.trim() || `Request ${decision.toLowerCase()} by manager review.`,
        step: 'Manager Review',
      }),
    );
    setActionOpen(false);
    setDecision('Approved');
    setDecisionNote('');
  };

  const actionDisabled = request.status !== 'Pending';

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2} alignItems={{ xs: 'flex-start', md: 'center' }}>
        <PageHeader title={request.title} subtitle={`${request.id} · ${request.department} · ${request.requester}`} />
        <Stack direction="row" spacing={1}>
          <Button component={RouterLink} to="/procurement" variant="outlined">
            Back to List
          </Button>
          <Button variant="contained" onClick={() => setActionOpen(true)} disabled={actionDisabled}>
            Take Action
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={2.5}>
        {approvalKpis.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <KpiCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)} variant="scrollable" sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Overview" />
        <Tab label="Attachments" />
        <Tab label="Approval History" />
        <Tab label="Comments" />
        <Tab label="Audit Logs" />
      </Tabs>

      {activeTab === 0 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Request Details" subtitle="Core procurement metadata and approver visibility">
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap">
                  <Chip label={`Priority: ${request.priority}`} color={request.priority === 'High' ? 'error' : request.priority === 'Medium' ? 'warning' : 'default'} variant="outlined" />
                  <StatusChip status={request.status} />
                  <Chip label={`Due ${request.dueDate}`} variant="outlined" />
                </Stack>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Vendor</Typography>
                    <Typography fontWeight={700}>{request.vendor}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Submitted</Typography>
                    <Typography fontWeight={700}>{formatDateTime(request.submittedAt)}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Requester</Typography>
                    <Typography fontWeight={700}>{request.requester}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Amount</Typography>
                    <Typography fontWeight={700}>{formatCurrency(request.amount, request.currency)}</Typography>
                  </Grid>
                </Grid>
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Attachments" subtitle="Supporting files">
              <Stack spacing={1.5}>
                {request.attachments.length ? (
                  request.attachments.map((file) => (
                    <Stack key={file.name} direction="row" justifyContent="space-between" sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                      <Typography fontWeight={600}>{file.name}</Typography>
                      <Typography variant="body2" color="text.secondary">{file.size}</Typography>
                    </Stack>
                  ))
                ) : (
                  <EmptyState title="No attachments" description="There are no files attached to this request." />
                )}
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 2 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Approval History" subtitle="Recorded routing steps">
              <Stack spacing={1.5}>
                {request.approvalHistory.length ? (
                  request.approvalHistory.map((step, index) => (
                    <Stack key={`${step.step}-${index}`} spacing={0.5} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                      <Typography fontWeight={700}>{step.step}</Typography>
                      <Typography variant="body2" color="text.secondary">Approver: {step.approver}</Typography>
                      <Typography variant="body2" color="text.secondary">Status: {step.status}</Typography>
                      <Typography variant="caption" color="text.secondary">{step.date ? formatDateTime(step.date) : 'Pending'}</Typography>
                      <Typography variant="body2">{step.note}</Typography>
                    </Stack>
                  ))
                ) : (
                  <EmptyState title="No approvals yet" description="Approval history will appear once the request enters routing." />
                )}
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 3 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Comments" subtitle="Collaborative discussion">
              <Stack spacing={1.5}>
                <TextField value={comment} onChange={(event) => setComment(event.target.value)} label="Add a comment" multiline minRows={3} />
                <Button variant="contained" onClick={submitComment} sx={{ alignSelf: 'flex-start' }}>Post Comment</Button>
                {request.comments.map((entry, index) => (
                  <Stack key={`${entry.author}-${index}`} spacing={0.5} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                    <Typography fontWeight={700}>{entry.author}</Typography>
                    <Typography variant="body2" color="text.secondary">{formatDateTime(entry.date)}</Typography>
                    <Typography>{entry.message}</Typography>
                  </Stack>
                ))}
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 4 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Audit Log" subtitle="Immutable event trace">
              <Stack spacing={1.5}>
                {request.auditLog.map((entry, index) => (
                  <Stack key={`${entry.event}-${index}`} spacing={0.25} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography fontWeight={700}>{entry.event}</Typography>
                    <Typography variant="body2" color="text.secondary">Actor: {entry.actor}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDateTime(entry.date)}</Typography>
                  </Stack>
                ))}
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      <Dialog open={actionOpen} onClose={() => setActionOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Review request</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField select label="Decision" value={decision} onChange={(event) => setDecision(event.target.value)}>
              <MenuItem value="Approved">Approve</MenuItem>
              <MenuItem value="Rejected">Reject</MenuItem>
            </TextField>
            <TextField
              label="Approval note"
              multiline
              minRows={3}
              value={decisionNote}
              onChange={(event) => setDecisionNote(event.target.value)}
              placeholder="Add a short note for the requester"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setActionOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitDecision}>Confirm</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
