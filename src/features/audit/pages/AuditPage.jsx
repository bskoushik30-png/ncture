import { useMemo, useState } from 'react';
import { Grid, Stack, Typography, Box, TextField, MenuItem } from '@mui/material';
import { useSelector } from 'react-redux';
import ChartCard from '../../../components/common/ChartCard';
import KpiCard from '../../../components/common/KpiCard';
import PageHeader from '../../../components/common/PageHeader';
import SearchBar from '../../../components/common/SearchBar';
import StatusChip from '../../../components/common/StatusChip';
import { formatDateTime } from '../../../utils/enterpriseFormatters';

const auditTypeOptions = ['All', 'User activity', 'System activity'];

export default function AuditPage() {
  const { logs } = useSelector((state) => state.audit);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');

  const filteredLogs = useMemo(() => {
    const term = search.trim().toLowerCase();
    return logs.filter((entry) => {
      const matchesSearch = !term || [entry.action, entry.actor, entry.type].some((field) => String(field).toLowerCase().includes(term));
      const matchesType = type === 'All' || entry.type === type;
      return matchesSearch && matchesType;
    });
  }, [logs, search, type]);

  const stats = [
    { label: 'Audit Logs', value: logs.length, tone: 'primary', delta: 'Tracked events' },
    { label: 'System Activities', value: logs.filter((entry) => entry.type === 'System activity').length, tone: 'secondary', delta: 'Platform actions' },
    { label: 'User Activities', value: logs.filter((entry) => entry.type === 'User activity').length, tone: 'success', delta: 'Human actions' },
    { label: 'Reports', value: 4, tone: 'warning', delta: 'Available exports' },
  ];

  return (
    <Stack spacing={3}>
      <PageHeader title="Audit Center" subtitle="Audit logs, system events, user actions, and generated reports." />

      <Grid container spacing={2.5}>
        {stats.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <KpiCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <ChartCard title="Audit Trail" subtitle="Immutable event sequence">
            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
                <SearchBar value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search audit entries" ariaLabel="Search audit entries" />
                <TextField select size="small" label="Event type" value={type} onChange={(event) => setType(event.target.value)} sx={{ minWidth: 200 }}>
                  {auditTypeOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              {filteredLogs.length ? filteredLogs.map((entry) => (
                <Box key={entry.id} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography fontWeight={700}>{entry.action}</Typography>
                      <Typography variant="body2" color="text.secondary">Actor: {entry.actor}</Typography>
                    </Box>
                    <StatusChip status={entry.type} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary">{formatDateTime(entry.time)}</Typography>
                </Box>
              )) : (
                <Box sx={{ p: 3, borderRadius: 3, border: '1px dashed', borderColor: 'divider' }}>
                  <Typography fontWeight={700}>No audit entries found.</Typography>
                  <Typography variant="body2" color="text.secondary">Try a different search term or event type.</Typography>
                </Box>
              )}
            </Stack>
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Stack spacing={2.5}>
            <ChartCard title="System Activities" subtitle="Background process telemetry">
              <Typography variant="body2" color="text.secondary">All scheduled scans, syncs, and lifecycle events are recorded for traceability.</Typography>
            </ChartCard>
            <ChartCard title="User Activities" subtitle="Identity and interaction trace">
              <Typography variant="body2" color="text.secondary">User approvals, comments, and record updates are captured with timestamp fidelity.</Typography>
            </ChartCard>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
}
