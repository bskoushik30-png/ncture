import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, Button, Chip, Grid, Stack, Typography } from '@mui/material';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  CartesianGrid,
} from 'recharts';
import { FiClock, FiLayers, FiPlusCircle, FiRefreshCcw, FiShield, FiUsers, FiZap } from 'react-icons/fi';
import { FaRegClipboard, FaTasks } from 'react-icons/fa';
import { MdOutlineRequestPage } from 'react-icons/md';
import ChartCard from '../../../components/common/ChartCard';
import DataTable from '../../../components/common/DataTable';
import EmptyState from '../../../components/common/EmptyState';
import ErrorState from '../../../components/common/ErrorState';
import FilterPanel from '../../../components/common/FilterPanel';
import KpiCard from '../../../components/common/KpiCard';
import StatCard from '../../../components/common/StatCard';
import Loader from '../../../components/common/Loader';
import PageHeader from '../../../components/common/PageHeader';
import Pagination from '../../../components/common/Pagination';
import SearchBar from '../../../components/common/SearchBar';
import StatusChip from '../../../components/common/StatusChip';
import { safeDate } from '../../../utils/formatters';
import { clearDashboardError, setDashboardDepartment, setDashboardSearch, setDashboardStatus } from '../../../store/dashboardSlice';

const activityColumns = [
  { id: 'action', label: 'Activity', sortable: true, render: (row) => <Typography fontWeight={700}>{row.action}</Typography> },
  { id: 'owner', label: 'Owner', sortable: true },
  { id: 'department', label: 'Department', sortable: true },
  { id: 'status', label: 'Status', render: (row) => <StatusChip status={row.status} /> },
  { id: 'timestamp', label: 'Timestamp', sortable: true, render: (row) => <Typography variant="body2">{safeDate(row.timestamp)}</Typography> },
];

const quickActionIcons = {
  'Create request': <MdOutlineRequestPage size={20} />,
  'Review approvals': <FaRegClipboard size={18} />,
  'Schedule audit': <FaTasks size={18} />,
  'Add vendor': <FiUsers size={18} />,
};

const statCards = [
  { label: 'Service health', value: '99.94%', icon: <FiShield />, helper: 'Core governance services are healthy.' },
  { label: 'Approvals SLA', value: '3.4h', icon: <FiClock />, helper: 'Average approval cycle time this month.' },
  { label: 'Active workflows', value: '42', icon: <FiLayers />, helper: 'Requests and review processes in flight.' },
  { label: 'Automation uplift', value: '+18%', icon: <FiZap />, helper: 'Manual steps removed since last quarter.' },
];

const pieColors = ['#2563EB', '#10B981', '#F59E0B'];

export default function DashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { summary, charts, activities, quickActions, announcements, upcomingTasks, filters, loading, error } = useSelector((state) => state.dashboard);
  const notifications = useSelector((state) => state.notifications.items);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortDirection, setSortDirection] = useState('desc');
  const rowsPerPage = 4;
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (location.state?.focusActivitySearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [location.state]);

  const goToNewRequest = () => {
    navigate('/procurement', { state: { openCreate: true } });
  };

  const filteredActivities = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();

    return activities
      .filter((item) => {
        const matchesSearch =
          !searchTerm ||
          [item.action, item.owner, item.department, item.status].some((field) => field.toLowerCase().includes(searchTerm));
        const matchesStatus = filters.status === 'All' || item.status === filters.status;
        const matchesDepartment = filters.department === 'All' || item.department === filters.department;
        return matchesSearch && matchesStatus && matchesDepartment;
      })
      .sort((a, b) => {
        const left = String(a[sortBy] || '').toLowerCase();
        const right = String(b[sortBy] || '').toLowerCase();
        if (sortDirection === 'asc') {
          return left.localeCompare(right);
        }
        return right.localeCompare(left);
      });
  }, [activities, filters.department, filters.search, filters.status, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredActivities.length / rowsPerPage));
  const paginatedActivities = filteredActivities.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const handleSort = (columnId) => {
    if (sortBy === columnId) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setSortBy(columnId);
    setSortDirection('asc');
  };

  const handleSearchChange = (event) => {
    dispatch(setDashboardSearch(event.target.value));
    setPage(1);
  };

  const handleFilterChange = (field, value) => {
    if (field === 'status') {
      dispatch(setDashboardStatus(value));
    }
    if (field === 'department') {
      dispatch(setDashboardDepartment(value));
    }
    setPage(1);
  };

  const departments = useMemo(() => ['All', ...new Set(activities.map((item) => item.department))], [activities]);
  const statuses = ['All', 'Approved', 'Pending', 'Rejected'];

  if (loading) {
    return <Loader label="Loading executive dashboard" />;
  }

  if (error) {
    return <ErrorState title="Dashboard unavailable" message={error} onRetry={() => dispatch(clearDashboardError())} />;
  }

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', lg: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', lg: 'center' }} spacing={2}>
        <PageHeader
          title="Executive Dashboard"
          subtitle={`Enterprise visibility updated ${safeDate(new Date())}. A single command center for governance operations.`}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button variant="contained" startIcon={<FiPlusCircle />} onClick={goToNewRequest}>
            New Request
          </Button>
          <Button variant="outlined" startIcon={<FiRefreshCcw />}>
            Refresh
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={2.5}>
        {summary.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <KpiCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        {statCards.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <StatCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} xl={8}>
          <ChartCard title="Monthly Procurement Trend" subtitle="Requests, approvals, pending, and rejections over time">
            <Box sx={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <AreaChart data={charts.monthlyProcurementTrend}>
                  <defs>
                    <linearGradient id="procurementRequests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="requests" stroke="#2563EB" fill="url(#procurementRequests)" strokeWidth={2} />
                  <Area type="monotone" dataKey="approved" stroke="#10B981" fillOpacity={0} strokeWidth={2} />
                  <Area type="monotone" dataKey="pending" stroke="#F59E0B" fillOpacity={0} strokeWidth={2} />
                  <Area type="monotone" dataKey="rejected" stroke="#EF4444" fillOpacity={0} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </ChartCard>
        </Grid>
        <Grid item xs={12} xl={4}>
          <ChartCard title="Risk Distribution" subtitle="Open risk profile by severity">
            <Box sx={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={charts.riskDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={65} outerRadius={110} paddingAngle={4}>
                    {charts.riskDistribution.map((entry, index) => (
                      <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </ChartCard>
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={6}>
          <ChartCard title="Department Spending" subtitle="Current allocation across business units">
            <Box sx={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={charts.departmentSpending} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="department" width={90} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2563EB" radius={[0, 10, 10, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={6}>
          <ChartCard title="Compliance Trend" subtitle="Audit-ready control score progress">
            <Box sx={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={charts.complianceTrend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                  <XAxis dataKey="month" />
                  <YAxis domain={[80, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </ChartCard>
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} xl={8}>
          <ChartCard title="Recent Activities" subtitle="Operational events across the platform">
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                <SearchBar inputRef={searchInputRef} value={filters.search} onChange={handleSearchChange} placeholder="Search activities" ariaLabel="Search dashboard activities" />
              </Stack>
              <FilterPanel filters={filters} onFilterChange={handleFilterChange} statusOptions={statuses} departmentOptions={departments} />
              <DataTable columns={activityColumns} rows={paginatedActivities} sortBy={sortBy} sortDirection={sortDirection} onSort={handleSort} />
              <Pagination
                page={page}
                count={totalPages}
                onChange={(_, value) => setPage(value)}
                totalLabel={`${filteredActivities.length} records found`}
              />
            </Stack>
          </ChartCard>
        </Grid>
        <Grid item xs={12} xl={4}>
          <Stack spacing={2.5}>
            <ChartCard title="Quick Actions" subtitle="Common operational shortcuts">
              <Stack spacing={1.5}>
                {quickActions.map((action) => (
                  <Button
                    key={action}
                    variant="outlined"
                    startIcon={quickActionIcons[action]}
                    sx={{ justifyContent: 'flex-start' }}
                    onClick={action === 'Create request' ? goToNewRequest : undefined}
                  >
                    {action}
                  </Button>
                ))}
              </Stack>
            </ChartCard>
            <ChartCard title="Notifications" subtitle="Latest platform alerts">
              <Stack spacing={1.5}>
                {notifications.slice(0, 3).map((notification) => (
                  <Box key={notification.id} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                    <Stack direction="row" justifyContent="space-between" spacing={2}>
                      <Box>
                        <Typography fontWeight={700}>{notification.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {notification.message}
                        </Typography>
                      </Box>
                      <Chip size="small" label={notification.severity} />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </ChartCard>
            <ChartCard title="Announcements" subtitle="Important broadcast messages">
              <Stack spacing={1.5}>
                {announcements.map((announcement) => (
                  <Box key={announcement.id} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography fontWeight={700}>{announcement.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {announcement.message}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </ChartCard>
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={5}>
          <ChartCard title="Upcoming Tasks" subtitle="Items due soon">
            {upcomingTasks.length ? (
              <Stack spacing={1.5}>
                {upcomingTasks.map((task) => (
                  <Box key={task.id} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Stack direction="row" justifyContent="space-between" spacing={2} alignItems="flex-start">
                      <Box>
                        <Typography fontWeight={700}>{task.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Due {task.due}
                        </Typography>
                      </Box>
                      <Chip size="small" label={task.priority} color={task.priority === 'High' ? 'error' : 'warning'} variant="outlined" />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            ) : (
              <EmptyState title="No upcoming tasks" description="Everything is on schedule." />
            )}
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={7}>
          <ChartCard title="Phase 1 Scope" subtitle="Foundation delivered in this release">
            <Stack spacing={1.5}>
              <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                <Typography fontWeight={700}>Authentication and persistence</Typography>
                <Typography variant="body2" color="text.secondary">
                  Login, forgot password, reset password, Redux Toolkit, and Redux Persist are fully wired.
                </Typography>
              </Box>
              <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                <Typography fontWeight={700}>Enterprise shell</Typography>
                <Typography variant="body2" color="text.secondary">
                  Responsive sidebar, breadcrumb, profile menu, and notification drawer are active.
                </Typography>
              </Box>
              <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                <Typography fontWeight={700}>Scalable dashboard foundation</Typography>
                <Typography variant="body2" color="text.secondary">
                  Reusable components and mock-backed charts prepare the app for the next domain modules.
                </Typography>
              </Box>
            </Stack>
          </ChartCard>
        </Grid>
      </Grid>
    </Stack>
  );
}

