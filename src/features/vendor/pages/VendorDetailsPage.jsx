import { useState } from 'react';
import { Grid, Stack, Typography, Chip, Button, Tab, Tabs, Dialog, DialogActions, DialogContent, DialogTitle, TextField, MenuItem } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams, Link as RouterLink } from 'react-router-dom';
import ChartCard from '../../../components/common/ChartCard';
import EmptyState from '../../../components/common/EmptyState';
import KpiCard from '../../../components/common/KpiCard';
import PageHeader from '../../../components/common/PageHeader';
import StatusChip from '../../../components/common/StatusChip';
import { formatDateTime } from '../../../utils/enterpriseFormatters';
import { updateVendor } from '../../../store/vendorSlice';
import { useAuth } from '../../../hooks/useAuth';

export default function VendorDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const record = useSelector((state) => state.vendors.items.find((entry) => entry.id === id));
  const [activeTab, setActiveTab] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDetails, setEditDetails] = useState('');

  if (!record) {
    return <EmptyState title="Vendor not found" description="The selected vendor record could not be located." actionLabel="Back to vendors" onAction={() => navigate('/vendors')} />;
  }

  const handleOpenEdit = () => {
    setEditName(record.name);
    setEditCategory(record.category);
    setEditStatus(record.status);
    setEditContact(record.contact);
    setEditEmail(record.email);
    setEditPhone(record.phone);
    setEditDetails(record.details);
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    dispatch(
      updateVendor({
        id: record.id,
        changes: {
          name: editName,
          category: editCategory,
          status: editStatus,
          contact: editContact,
          email: editEmail,
          phone: editPhone,
          details: editDetails,
        },
        actor: user?.name || 'Current User',
        note: 'Vendor profile details updated via management console.',
      })
    );
    setEditOpen(false);
  };

  const cards = [
    { label: 'Risk Score', value: record.riskScore, tone: record.riskScore > 50 ? 'error' : record.riskScore > 25 ? 'warning' : 'success', delta: 'Lower is better' },
    { label: 'Category', value: record.category, tone: 'primary', delta: record.status },
    { label: 'Documents', value: record.documents.length, tone: 'secondary', delta: 'Attached files' },
    { label: 'Status', value: record.status, tone: record.status === 'Active' ? 'success' : 'warning', delta: 'Lifecycle state' },
  ];

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} spacing={2}>
        <PageHeader title={record.name} subtitle={`${record.id}  ·  ${record.category}`} />
        <Stack direction="row" spacing={1}>
          <Button component={RouterLink} to="/vendors" variant="outlined">Back to List</Button>
          <Button variant="contained" onClick={handleOpenEdit}>Update Vendor</Button>
        </Stack>
      </Stack>

      <Grid container spacing={2.5}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.label}>
            <KpiCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)} variant="scrollable" sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Basic Details" />
        <Tab label="Contacts" />
        <Tab label="Documents" />
        <Tab label="Risk Information" />
        <Tab label="History" />
      </Tabs>

      {activeTab === 0 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Basic Details" subtitle="Operational profile and status">
              <Stack spacing={1.5}>
                <Typography><strong>Vendor Name:</strong> {record.name}</Typography>
                <Typography><strong>Vendor ID:</strong> {record.id}</Typography>
                <Typography><strong>Category:</strong> {record.category}</Typography>
                <Typography><strong>Description:</strong> {record.details}</Typography>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography><strong>Status:</strong></Typography>
                  <StatusChip status={record.status} />
                </Stack>
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Primary Contacts" subtitle="Representative information">
              <Stack spacing={1.5}>
                <Typography><strong>Primary Contact:</strong> {record.contact}</Typography>
                <Typography><strong>Email:</strong> {record.email}</Typography>
                <Typography><strong>Phone:</strong> {record.phone}</Typography>
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 2 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Vendor Documents" subtitle="Uploaded due diligence assets">
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {record.documents.map((doc) => (
                  <Chip key={doc} label={doc} variant="outlined" />
                ))}
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 3 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Risk Profile" subtitle="Governance risk posture details">
              <Stack spacing={1.5}>
                <Typography><strong>Risk Score:</strong> {record.riskScore}</Typography>
                <Typography><strong>Risk Tier:</strong> {record.riskScore > 50 ? 'High Risk' : record.riskScore > 25 ? 'Medium Risk' : 'Low Risk'}</Typography>
                <Typography variant="body2">This vendor is actively monitored. Controls are assessed periodically based on the assigned risk score tier.</Typography>
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      {activeTab === 4 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <ChartCard title="Vendor History" subtitle="Latest review and modifications">
              <Stack spacing={1.5}>
                <Typography variant="body2" color="text.secondary">Last reviewed: {formatDateTime(new Date().toISOString())}</Typography>
                {record.history && record.history.length ? (
                  record.history.map((event, index) => (
                    <Stack key={index} spacing={0.5} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover', mb: 1 }}>
                      <Typography fontWeight={700}>{event.event}</Typography>
                      <Typography variant="body2" color="text.secondary">Actor: {event.actor}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDateTime(event.date)}</Typography>
                      <Typography variant="body2">{event.note}</Typography>
                    </Stack>
                  ))
                ) : (
                  <Typography variant="body2">Vendor record is maintained in the enterprise governance register and linked to all procurement activity.</Typography>
                )}
              </Stack>
            </ChartCard>
          </Grid>
        </Grid>
      )}

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Update Vendor Profile</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="Vendor Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
            <TextField label="Category" value={editCategory} onChange={(e) => setEditCategory(e.target.value)} />
            <TextField select label="Status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Under Review">Under Review</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
            </TextField>
            <TextField label="Primary Contact" value={editContact} onChange={(e) => setEditContact(e.target.value)} />
            <TextField label="Email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
            <TextField label="Phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            <TextField label="Details" multiline minRows={3} value={editDetails} onChange={(e) => setEditDetails(e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={!editName.trim()}>Save Changes</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
