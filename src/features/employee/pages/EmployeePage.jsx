import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import {
  Alert,
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FiBell, FiClipboard, FiHome, FiLogOut, FiMenu, FiPlusCircle, FiSettings, FiUser } from 'react-icons/fi';
import { logout } from '../../../features/auth/authSlice';
import { procurementRequestSchema } from '../../../utils/enterpriseSchemas';
import { initialsFromName, safeDate } from '../../../utils/formatters';
import { useAuth } from '../../../hooks/useAuth';
import FormInput from '../../../components/common/FormInput';
import PageHeader from '../../../components/common/PageHeader';
import Pagination from '../../../components/common/Pagination';
import SearchBar from '../../../components/common/SearchBar';
import StatusChip from '../../../components/common/StatusChip';
import DataTable from '../../../components/common/DataTable';
import StatCard from '../../../components/common/StatCard';
import { markAllNotificationsRead, markNotificationRead } from '../../../store/notificationSlice';
import { toggleMode } from '../../../store/uiSlice';

const drawerWidth = 320;
const surfaceSx = {
  p: 3,
  borderRadius: 4,
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: 'background.paper',
};

const sidebarItems = [
  { key: 'dashboard', label: 'Dashboard', icon: FiHome },
  { key: 'requests', label: 'My Requests', icon: FiClipboard },
  { key: 'create-request', label: 'Create Request', icon: FiPlusCircle },
  { key: 'notifications', label: 'Notifications', icon: FiBell },
  { key: 'profile', label: 'Profile', icon: FiUser },
  { key: 'preferences', label: 'Preferences', icon: FiSettings },
];

const departmentOptions = [
  { label: 'IT', value: 'IT' },
  { label: 'Finance', value: 'Finance' },
  { label: 'Operations', value: 'Operations' },
  { label: 'Human Resources', value: 'Human Resources' },
  { label: 'Facilities', value: 'Facilities' },
  { label: 'Security', value: 'Security' },
  { label: 'Marketing', value: 'Marketing' },
];

const priorityOptions = [
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
  { label: 'High', value: 'High' },
  { label: 'Critical', value: 'Critical' },
];

const requestColumns = [
  { id: 'id', label: 'Request ID', sortable: true, render: (row) => <Typography fontWeight={700}>{row.id}</Typography> },
  {
    id: 'title',
    label: 'Request',
    sortable: true,
    render: (row) => (
      <Stack spacing={0.25}>
        <Typography fontWeight={700}>{row.title}</Typography>
        <Typography variant="body2" color="text.secondary">
          Requested by {row.requester}
        </Typography>
      </Stack>
    ),
  },
  { id: 'department', label: 'Department', sortable: true },
  { id: 'amount', label: 'Amount', sortable: true, render: (row) => <Typography fontWeight={700}>${row.amount.toLocaleString('en-US')}</Typography> },
  { id: 'status', label: 'Status', sortable: true, render: (row) => <StatusChip status={row.status} /> },
  { id: 'submittedAt', label: 'Submitted', sortable: true, render: (row) => <Typography variant="body2">{safeDate(row.submittedAt)}</Typography> },
];

const sectionMeta = {
  dashboard: { title: 'Employee Dashboard', subtitle: 'Track requests, stay informed, and manage self-service tasks from one place.' },
  requests: { title: 'My Requests', subtitle: 'Review the requests you submitted and monitor their approval status.' },
  'create-request': { title: 'Create Request', subtitle: 'Submit a new request with the required business details.' },
  notifications: { title: 'Notifications', subtitle: 'Stay up to date on approvals, comments, and policy alerts.' },
  profile: { title: 'Profile', subtitle: 'View your profile and organizational details.' },
  preferences: { title: 'Preferences', subtitle: 'Adjust how the employee portal behaves and how alerts are delivered.' },
};

const buildInitialRequests = (ownerName) => [
  { id: 'ER-7001', title: 'Laptop replacement', requester: ownerName, department: 'IT', amount: 1499, status: 'Pending', priority: 'High', submittedAt: '2026-07-04T09:15:00Z' },
  { id: 'ER-7002', title: 'Conference travel booking', requester: ownerName, department: 'Operations', amount: 2380, status: 'Approved', priority: 'Medium', submittedAt: '2026-06-29T14:05:00Z' },
  { id: 'ER-7003', title: 'Training subscription access', requester: ownerName, department: 'Human Resources', amount: 640, status: 'Approved', priority: 'Low', submittedAt: '2026-06-26T11:20:00Z' },
  { id: 'ER-7004', title: 'Security badge renewal', requester: ownerName, department: 'Security', amount: 120, status: 'Rejected', priority: 'Medium', submittedAt: '2026-06-21T08:40:00Z' },
  { id: 'ER-7005', title: 'Team offsite venue hold', requester: ownerName, department: 'Marketing', amount: 5400, status: 'Pending', priority: 'Critical', submittedAt: '2026-07-02T16:10:00Z' },
];

function InfoRow({ label, value }) {
  return (
    <Stack spacing={0.25}>
      <Typography variant="caption" color="text.secondary" textTransform="uppercase" letterSpacing={0.8}>
        {label}
      </Typography>
      <Typography fontWeight={700}>{value}</Typography>
    </Stack>
  );
}

export default function EmployeePage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items: notifications, unreadCount } = useSelector((state) => state.notifications);
  const mode = useSelector((state) => state.ui.mode);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [requests, setRequests] = useState(() => buildInitialRequests(user?.name || 'Employee'));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('submittedAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [saveMessage, setSaveMessage] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [digestEmail, setDigestEmail] = useState(true);

  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    resolver: yupResolver(procurementRequestSchema),
    defaultValues: {
      title: '',
      requester: user?.name || 'Employee',
      department: 'IT',
      vendor: '',
      amount: '',
      priority: 'Medium',
    },
  });
  useEffect(() => {
    reset({
      title: '',
      requester: user?.name || 'Employee',
      department: 'IT',
      vendor: '',
      amount: '',
      priority: 'Medium',
    });
  }, [reset, user?.name]);

  useEffect(() => {
    if (!saveMessage) {
      return undefined;
    }

    const timer = window.setTimeout(() => setSaveMessage(''), 3500);
    return () => window.clearTimeout(timer);
  }, [saveMessage]);

  const initialRequests = useMemo(() => buildInitialRequests(user?.name || 'Employee'), [user?.name]);

  useEffect(() => {
    setRequests(initialRequests);
  }, [initialRequests]);

  const filteredRequests = useMemo(() => {
    const term = search.trim().toLowerCase();

    return requests
      .filter((request) => {
        const matchesSearch =
          !term ||
          [request.id, request.title, request.requester, request.department, request.status, request.priority].some((field) =>
            String(field).toLowerCase().includes(term),
          );
        const matchesStatus = statusFilter === 'All' || request.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const leftValue =
          sortBy === 'amount'
            ? a.amount
            : sortBy === 'submittedAt'
              ? new Date(a.submittedAt).getTime()
              : String(a[sortBy] || '').toLowerCase();
        const rightValue =
          sortBy === 'amount'
            ? b.amount
            : sortBy === 'submittedAt'
              ? new Date(b.submittedAt).getTime()
              : String(b[sortBy] || '').toLowerCase();

        if (leftValue < rightValue) {
          return sortDirection === 'asc' ? -1 : 1;
        }
        if (leftValue > rightValue) {
          return sortDirection === 'asc' ? 1 : -1;
        }
        return 0;
      });
  }, [requests, search, statusFilter, sortBy, sortDirection]);

  const rowsPerPage = 4;
  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / rowsPerPage));
  const paginatedRequests = filteredRequests.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const dashboardStats = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((request) => request.status === 'Pending').length;
    const approved = requests.filter((request) => request.status === 'Approved').length;
    const rejected = requests.filter((request) => request.status === 'Rejected').length;

    return [
      { label: 'Total Requests', value: total, helper: 'All requests submitted from your profile.' },
      { label: 'Pending', value: pending, helper: 'Requests waiting for an approval decision.' },
      { label: 'Approved', value: approved, helper: 'Requests already cleared for execution.' },
      { label: 'Notifications', value: unreadCount, helper: 'Unread alerts and updates.' },
      { label: 'Rejected', value: rejected, helper: 'Requests that need revision or resubmission.' },
    ];
  }, [requests, unreadCount]);

  const openSection = (section) => {
    setActiveSection(section);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleSort = (columnId) => {
    if (sortBy === columnId) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setSortBy(columnId);
    setSortDirection('asc');
  };

  const onCreateRequest = async (values) => {
    const newRequest = {
      id: `ER-${String(Date.now()).slice(-6)}`,
      title: values.title,
      requester: values.requester,
      department: values.department,
      amount: Number(values.amount),
      status: 'Pending',
      priority: values.priority,
      submittedAt: new Date().toISOString(),
    };

    setRequests((current) => [newRequest, ...current]);
    setSaveMessage(`Request ${newRequest.id} has been submitted successfully.`);
    setActiveSection('requests');
    setPage(1);
    reset({
      title: '',
      requester: user?.name || 'Employee',
      department: 'IT',
      vendor: '',
      amount: '',
      priority: 'Medium',
    });
  };

  const section = sectionMeta[activeSection] || sectionMeta.dashboard;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 3, pb: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="h6" fontWeight={800} letterSpacing={0.2}>
              e-GRCP
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Employee self-service portal
            </Typography>
          </Box>
          <Avatar sx={{ bgcolor: 'primary.main' }}>{initialsFromName(user?.name || 'Employee')}</Avatar>
        </Stack>
      </Box>
      <Divider />
      <List sx={{ px: 2, py: 1, flex: 1 }}>
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          return (
            <ListItemButton
              key={item.key}
              selected={activeSection === item.key}
              onClick={() => openSection(item.key)}
              sx={{
                borderRadius: 3,
                mb: 1,
                minHeight: 48,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'common.white',
                  '&:hover': { bgcolor: 'primary.dark' },
                  '& .MuiListItemIcon-root': { color: 'common.white' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>
                <Icon size={20} />
              </ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 700 }} />
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ p: 3, pt: 0 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 3,
            bgcolor: mode === 'dark' ? 'rgba(15, 23, 42, 0.78)' : 'rgba(37, 99, 235, 0.06)',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack spacing={1.25}>
            <Stack direction="row" spacing={1.2} alignItems="center">
              <Avatar sx={{ bgcolor: 'secondary.main' }}>{initialsFromName(user?.name || 'Employee')}</Avatar>
              <Box>
                <Typography fontWeight={800}>{user?.name || 'Employee User'}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {user?.role || 'Employee'}
                </Typography>
              </Box>
            </Stack>
            <Button variant="outlined" color="error" startIcon={<FiLogOut />} onClick={handleLogout}>
              Logout
            </Button>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
  const renderDashboard = () => (
    <Stack spacing={3}>
      {saveMessage ? <Alert severity="success">{saveMessage}</Alert> : null}
      <Grid container spacing={2.5}>
        {dashboardStats.map((item) => (
          <Grid key={item.label} item xs={12} sm={6} lg={4} xl={3}>
            <StatCard label={item.label} value={item.value} helper={item.helper} />
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={2.5}>
        <Grid item xs={12} xl={8}>
          <Paper elevation={0} sx={surfaceSx}>
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Recent requests
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  The latest requests in your queue.
                </Typography>
              </Box>
              <Stack spacing={1.5}>
                {requests.slice(0, 3).map((request) => (
                  <Paper key={request.id} elevation={0} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                    <Stack direction="row" justifyContent="space-between" spacing={2} alignItems="flex-start">
                      <Box>
                        <Typography fontWeight={800}>{request.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {request.department} · {request.id} · {safeDate(request.submittedAt)}
                        </Typography>
                      </Box>
                      <StatusChip status={request.status} />
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </Stack>
          </Paper>
        </Grid>
        <Grid item xs={12} xl={4}>
          <Stack spacing={2.5}>
            <Paper elevation={0} sx={surfaceSx}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    Quick actions
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Jump straight to common tasks.
                  </Typography>
                </Box>
                <Stack spacing={1.25}>
                  <Button variant="contained" startIcon={<FiPlusCircle />} onClick={() => openSection('create-request')}>
                    Create Request
                  </Button>
                  <Button variant="outlined" startIcon={<FiClipboard />} onClick={() => openSection('requests')}>
                    My Requests
                  </Button>
                  <Button variant="outlined" startIcon={<FiBell />} onClick={() => openSection('notifications')}>
                    Notifications
                  </Button>
                  <Button variant="outlined" startIcon={<FiSettings />} onClick={() => openSection('preferences')}>
                    Preferences
                  </Button>
                </Stack>
              </Stack>
            </Paper>
            <Paper elevation={0} sx={surfaceSx}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    Attention needed
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Items that may need your follow-up.
                  </Typography>
                </Box>
                <Stack spacing={1.25}>
                  {requests
                    .filter((request) => request.status !== 'Approved')
                    .slice(0, 2)
                    .map((request) => (
                      <Paper key={request.id} elevation={0} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                        <Typography fontWeight={700}>{request.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {request.priority} priority · {request.status}
                        </Typography>
                      </Paper>
                    ))}
                </Stack>
              </Stack>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
  const renderRequests = () => (
    <Stack spacing={3}>
      {saveMessage ? <Alert severity="success">{saveMessage}</Alert> : null}
      <Paper elevation={0} sx={surfaceSx}>
        <Stack spacing={2.5}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} spacing={2}>
            <SearchBar value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search requests" />
            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}
              sx={{ minWidth: 180 }}
            >
              {['All', 'Pending', 'Approved', 'Rejected'].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
          <DataTable columns={requestColumns} rows={paginatedRequests} sortBy={sortBy} sortDirection={sortDirection} onSort={handleSort} emptyTitle="No requests found" emptyDescription="Try a different search term or status filter." />
          <Pagination page={page} count={totalPages} onChange={(_, value) => setPage(value)} totalLabel={`${filteredRequests.length} requests shown`} />
        </Stack>
      </Paper>
    </Stack>
  );

  const renderCreateRequest = () => (
    <Paper elevation={0} sx={surfaceSx}>
      <Stack spacing={3} component="form" onSubmit={handleSubmit(onCreateRequest)}>
        <Alert severity="info">Request submissions are routed to your manager and the relevant business approvers.</Alert>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <FormInput control={control} name="title" label="Request Title" autoComplete="off" />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormInput control={control} name="requester" label="Requester" disabled />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormInput control={control} name="department" label="Department" select options={departmentOptions} />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormInput control={control} name="vendor" label="Preferred Vendor" autoComplete="off" />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormInput control={control} name="amount" label="Estimated Amount" type="number" autoComplete="off" />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormInput control={control} name="priority" label="Priority" select options={priorityOptions} />
          </Grid>
        </Grid>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="flex-end">
          <Button variant="outlined" onClick={() => openSection('requests')}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
  const renderNotifications = () => (
    <Paper elevation={0} sx={surfaceSx}>
      <Stack spacing={2.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} flexWrap="wrap">
          <Box>
            <Typography variant="h6" fontWeight={800}>
              Alerts and updates
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Unread notifications are highlighted for quick review.
            </Typography>
          </Box>
          <Button variant="outlined" onClick={() => dispatch(markAllNotificationsRead())} disabled={!unreadCount}>
            Mark all read
          </Button>
        </Stack>
        <Stack spacing={1.5}>
          {notifications.map((notification) => (
            <Paper
              key={notification.id}
              elevation={0}
              onClick={() => dispatch(markNotificationRead(notification.id))}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  dispatch(markNotificationRead(notification.id));
                }
              }}
              sx={{
                p: 2,
                borderRadius: 3,
                cursor: 'pointer',
                bgcolor: notification.read ? 'background.paper' : 'action.hover',
                border: '1px solid',
                borderColor: notification.read ? 'divider' : 'primary.main',
              }}
            >
              <Stack direction="row" justifyContent="space-between" spacing={2} alignItems="flex-start">
                <Box>
                  <Typography fontWeight={800}>{notification.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {notification.message}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {notification.time}
                  </Typography>
                </Box>
                <Chip size="small" label={notification.read ? 'Read' : 'Unread'} color={notification.read ? 'default' : 'primary'} variant="outlined" />
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Stack>
    </Paper>
  );

  const renderProfile = () => (
    <Grid container spacing={2.5}>
      <Grid item xs={12} lg={5}>
        <Paper elevation={0} sx={surfaceSx}>
          <Stack spacing={3} alignItems="center" textAlign="center">
            <Avatar sx={{ width: 84, height: 84, bgcolor: 'primary.main', fontSize: 28 }}>{initialsFromName(user?.name || 'Employee')}</Avatar>
            <Box>
              <Typography variant="h5" fontWeight={800}>
                {user?.name || 'Employee User'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user?.email || 'employee@egrcp.com'}
              </Typography>
            </Box>
            <Chip label={user?.role || 'Employee'} color="primary" variant="outlined" />
            <Divider flexItem />
            <Stack spacing={1.5} sx={{ width: '100%' }}>
              <InfoRow label="Employee ID" value="EMP-2048" />
              <InfoRow label="Department" value="Operations" />
              <InfoRow label="Manager" value="Raj Mehta" />
              <InfoRow label="Location" value="Bengaluru, India" />
            </Stack>
          </Stack>
        </Paper>
      </Grid>
      <Grid item xs={12} lg={7}>
        <Stack spacing={2.5}>
          <Paper elevation={0} sx={surfaceSx}>
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={800}>
                Contact details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <InfoRow label="Email" value={user?.email || 'employee@egrcp.com'} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoRow label="Phone" value="+91 98765 43210" />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoRow label="Desk" value="Tower B - 14th Floor" />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoRow label="Last login" value="Today, 08:14 AM" />
                </Grid>
              </Grid>
            </Stack>
          </Paper>
          <Paper elevation={0} sx={surfaceSx}>
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={800}>
                Self-service status
              </Typography>
              <Stack spacing={1.5}>
                <Chip label="Profile complete" color="success" variant="outlined" />
                <Chip label="MFA enabled" color="primary" variant="outlined" />
                <Chip label="Password expires in 32 days" color="warning" variant="outlined" />
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Grid>
    </Grid>
  );

  const renderPreferences = () => (
    <Grid container spacing={2.5}>
      <Grid item xs={12} lg={6}>
        <Paper elevation={0} sx={surfaceSx}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Portal preferences
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tune the employee experience to match your workflow.
              </Typography>
            </Box>
            <FormControlLabel
              control={<Switch checked={mode === 'dark'} onChange={() => dispatch(toggleMode())} />}
              label={`Use ${mode === 'dark' ? 'light' : 'dark'} mode`}
            />
            <FormControlLabel
              control={<Switch checked={notificationsEnabled} onChange={(event) => setNotificationsEnabled(event.target.checked)} />}
              label="Enable in-app notifications"
            />
            <FormControlLabel
              control={<Switch checked={digestEmail} onChange={(event) => setDigestEmail(event.target.checked)} />}
              label="Send weekly digest email"
            />
            <Button variant="contained" onClick={() => setSaveMessage('Your preferences have been saved successfully.')}>Save Preferences</Button>
          </Stack>
        </Paper>
      </Grid>
      <Grid item xs={12} lg={6}>
        <Paper elevation={0} sx={surfaceSx}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Workflow shortcuts
              </Typography>
              <Typography variant="body2" color="text.secondary">
                These shortcuts help you move faster through common tasks.
              </Typography>
            </Box>
            <Button variant="outlined" startIcon={<FiPlusCircle />} onClick={() => openSection('create-request')}>
              Open create request form
            </Button>
            <Button variant="outlined" startIcon={<FiClipboard />} onClick={() => openSection('requests')}>
              Review submitted requests
            </Button>
            <Button variant="outlined" startIcon={<FiBell />} onClick={() => openSection('notifications')}>
              Check notifications
            </Button>
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        background:
          mode === 'dark'
            ? 'radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 36%), linear-gradient(180deg, #07111f 0%, #0b1324 100%)'
            : 'radial-gradient(circle at top left, rgba(37, 99, 235, 0.12), transparent 36%), linear-gradient(180deg, #f8fbff 0%, #eef5ff 100%)',
      }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backdropFilter: 'blur(20px)',
          backgroundColor: mode === 'dark' ? 'rgba(7, 17, 31, 0.78)' : 'rgba(255, 255, 255, 0.82)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.18)',
        }}
      >
        <Toolbar sx={{ gap: 2, justifyContent: 'space-between' }}>
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
            <IconButton aria-label="Open employee navigation menu" onClick={() => setMobileOpen(true)} sx={{ display: { md: 'none' } }}>
              <FiMenu />
            </IconButton>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={800} noWrap>
                Employee Workspace
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                Welcome back, {user?.name || 'Employee'}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Badge color="secondary" badgeContent={unreadCount}>
              <IconButton aria-label={`${unreadCount} unread notifications`} onClick={() => openSection('notifications')}>
                <FiBell />
              </IconButton>
            </Badge>
            <Button variant="outlined" color="inherit" onClick={() => openSection('profile')} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              Profile
            </Button>
            <Avatar sx={{ bgcolor: 'secondary.main' }}>{initialsFromName(user?.name || 'Employee')}</Avatar>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={isMobile ? mobileOpen : true}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid rgba(148, 163, 184, 0.18)',
              background:
                mode === 'dark'
                  ? 'linear-gradient(180deg, rgba(8,15,27,0.96) 0%, rgba(10,18,31,0.94) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(247,250,255,0.94) 100%)',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, width: '100%' }}>
        <Toolbar />
        <Stack spacing={3}>
          <PageHeader title={section.title} subtitle={section.subtitle} />
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: mode === 'dark' ? 'rgba(15, 23, 42, 0.84)' : 'rgba(255,255,255,0.82)',
              backdropFilter: 'blur(18px)',
            }}
          >
            {activeSection === 'dashboard' ? renderDashboard() : null}
            {activeSection === 'requests' ? renderRequests() : null}
            {activeSection === 'create-request' ? renderCreateRequest() : null}
            {activeSection === 'notifications' ? renderNotifications() : null}
            {activeSection === 'profile' ? renderProfile() : null}
            {activeSection === 'preferences' ? renderPreferences() : null}
          </Paper>
        </Stack>
      </Box>
    </Box>
  );
}

