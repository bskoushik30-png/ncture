import { Grid, Stack, Typography, Box, Chip } from '@mui/material';
import { useSelector } from 'react-redux';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import ChartCard from '../../../components/common/ChartCard';
import KpiCard from '../../../components/common/KpiCard';
import PageHeader from '../../../components/common/PageHeader';
import StatusChip from '../../../components/common/StatusChip';
import { formatDate } from '../../../utils/enterpriseFormatters';

export default function CompliancePage() {
  const { violations, expiredCertificates, missingDocuments, timeline } = useSelector((state) => state.compliance);

  const stats = [
    { label: 'Violations', value: violations.filter((item) => item.status === 'Open').length, tone: 'error', delta: 'Open issues' },
    { label: 'Expired Certificates', value: expiredCertificates.length, tone: 'warning', delta: 'Needs renewal' },
    { label: 'Missing Documents', value: missingDocuments.length, tone: 'secondary', delta: 'Awaiting upload' },
    { label: 'Current Compliance', value: '95%', tone: 'success', delta: 'Trend improving' },
  ];

  return (
    <Stack spacing={3}>
      <PageHeader title="Compliance Center" subtitle="Policy adherence, certificate hygiene, and evidence tracking." />

      <Grid container spacing={2.5}>
        {stats.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <KpiCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <ChartCard title="Compliance Timeline" subtitle="Control score progression">
            <Box sx={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" />
                  <YAxis domain={[80, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Stack spacing={2.5}>
            <ChartCard title="Violations" subtitle="Open control issues">
              <Stack spacing={1.25}>
                {violations.map((violation) => (
                  <Box key={violation.id} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography fontWeight={700}>{violation.control}</Typography>
                    <Typography variant="body2" color="text.secondary">Owner: {violation.owner}  ·  Due {violation.due}</Typography>
                    <StatusChip status={violation.status} />
                  </Box>
                ))}
              </Stack>
            </ChartCard>
            <ChartCard title="Expired Certificates" subtitle="Renewal backlog">
              <Stack spacing={1.25}>
                {expiredCertificates.map((certificate) => (
                  <Box key={certificate.id} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                    <Typography fontWeight={700}>{certificate.name}</Typography>
                    <Typography variant="body2" color="text.secondary">Vendor: {certificate.vendor}</Typography>
                    <Chip label={`Expired ${formatDate(certificate.expiredOn)}`} size="small" color="warning" sx={{ mt: 1 }} />
                  </Box>
                ))}
              </Stack>
            </ChartCard>
          </Stack>
        </Grid>
      </Grid>

      <ChartCard title="Missing Documents" subtitle="Outstanding evidence requests">
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {missingDocuments.map((item) => (
            <Chip key={item.id} label={`${item.name}  ·  ${item.vendor}`} variant="outlined" />
          ))}
        </Stack>
      </ChartCard>
    </Stack>
  );
}
