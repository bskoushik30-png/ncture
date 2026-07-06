import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Button, Chip, Divider, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import ChartCard from '../../../components/common/ChartCard';
import PageHeader from '../../../components/common/PageHeader';
import { downloadCsv, downloadXls, formatDateTime } from '../../../utils/enterpriseFormatters';
import reportService from '../../../services/reportService';
import { setReportDateRange, setReportDepartment, setReportType, saveReport, deleteSavedReport } from '../../../store/reportSlice';

const reportTypeOptions = ['All', 'Procurement Report', 'Vendor Report', 'Risk Report', 'Compliance Report'];
const departmentOptions = ['All', 'Finance', 'Operations', 'Risk', 'Compliance'];
const dateRangeOptions = ['All', '7 Days', '30 Days', '90 Days'];

export default function ReportsPage() {
  const dispatch = useDispatch();
  const { reports, savedReports, filters } = useSelector((state) => state.reports);
  const [saveName, setSaveName] = useState('');

  const filteredReports = useMemo(() => {
    const today = new Date();
    const daysBack = {
      '7 Days': 7,
      '30 Days': 30,
      '90 Days': 90,
    }[filters.dateRange];
    const cutoff = daysBack ? new Date(today.getTime() - daysBack * 24 * 60 * 60 * 1000) : null;

    return reports.filter((report) => {
      const matchesType = filters.type === 'All' || report.type === filters.type;
      const matchesDepartment = filters.department === 'All' || report.department === filters.department;
      const matchesDate = !cutoff || new Date(report.updatedAt) >= cutoff;
      return matchesType && matchesDepartment && matchesDate;
    });
  }, [filters.dateRange, filters.department, filters.type, reports]);

  const departmentData = useMemo(() => {
    return filteredReports.reduce((acc, report) => {
      const existing = acc.find((item) => item.department === report.department);
      if (existing) {
        existing.count += 1;
      } else {
        acc.push({ department: report.department, count: 1 });
      }
      return acc;
    }, []);
  }, [filteredReports]);

  const handleExportCsv = async () => {
    const { data } = await reportService.exportReport('enterprise-report-pack');
    const rows = [
      ['ID', 'Type', 'Title', 'Department', 'Format', 'Updated At'],
      ...filteredReports.map((report) => [report.id, report.type, report.title, report.department, report.format, report.updatedAt]),
      [],
      ['Export Type', data.type],
      ['Exported At', data.exportedAt],
    ];
    downloadCsv('reports-export.csv', rows);
  };

  const handleExportExcel = async () => {
    const { data } = await reportService.exportReport('enterprise-report-pack');
    const rows = [
      ['ID', 'Type', 'Title', 'Department', 'Format', 'Updated At'],
      ...filteredReports.map((report) => [report.id, report.type, report.title, report.department, report.format, report.updatedAt]),
      [],
      ['Export Type', data.type],
      ['Exported At', data.exportedAt],
    ];
    downloadXls('reports-export.xls', rows);
  };

  const handleSaveReport = () => {
    if (!saveName.trim()) return;
    dispatch(
      saveReport({
        name: saveName.trim(),
        filters: { ...filters },
        count: filteredReports.length,
      }),
    );
    setSaveName('');
  };

  const handleApplySavedReport = (savedFilters) => {
    dispatch(setReportType(savedFilters.type));
    dispatch(setReportDepartment(savedFilters.department));
    dispatch(setReportDateRange(savedFilters.dateRange));
  };

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} spacing={2}>
        <PageHeader title="Reporting Center" subtitle="Generate and export operational reports across the enterprise." />
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={handleExportCsv} disabled={!filteredReports.length}>Export CSV</Button>
          <Button variant="contained" onClick={handleExportExcel} disabled={!filteredReports.length}>Export Excel</Button>
        </Stack>
      </Stack>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <ChartCard title="Report Mix" subtitle="Report distribution by department">
            <Box sx={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="department" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={5}>
          <ChartCard title="Filters" subtitle="Available report criteria">
            <Stack spacing={1.5}>
              <TextField select label="Report Type" value={filters.type} onChange={(event) => dispatch(setReportType(event.target.value))}>
                {reportTypeOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
              <TextField select label="Department" value={filters.department} onChange={(event) => dispatch(setReportDepartment(event.target.value))}>
                {departmentOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
              <TextField select label="Date Range" value={filters.dateRange} onChange={(event) => dispatch(setReportDateRange(event.target.value))}>
                {dateRangeOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Chip label={`${filteredReports.length} reports`} color="primary" variant="outlined" />
                <Chip label={filters.type} variant="outlined" />
                <Chip label={filters.department} variant="outlined" />
                <Chip label={filters.dateRange} variant="outlined" />
              </Stack>
              <Divider sx={{ my: 1 }} />
              <Typography variant="body2" fontWeight={700}>Save Filter Configuration</Typography>
              <Stack direction="row" spacing={1}>
                <TextField size="small" placeholder="Report name" value={saveName} onChange={(event) => setSaveName(event.target.value)} />
                <Button variant="contained" color="secondary" onClick={handleSaveReport} disabled={!saveName.trim()}>Save</Button>
              </Stack>
            </Stack>
          </ChartCard>
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={6}>
          <ChartCard title="Available Reports" subtitle="Generated exports and latest refresh times">
            <Stack spacing={1.5}>
              {filteredReports.length ? filteredReports.map((report) => (
                <Box key={report.id} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography fontWeight={700}>{report.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {report.type} · {report.department}
                      </Typography>
                    </Box>
                    <Chip label={report.format} />
                  </Stack>
                  <Typography variant="caption" color="text.secondary">Updated {formatDateTime(report.updatedAt)}</Typography>
                </Box>
              )) : (
                <Box sx={{ p: 3, borderRadius: 3, border: '1px dashed', borderColor: 'divider' }}>
                  <Typography fontWeight={700}>No reports match the selected filters.</Typography>
                  <Typography variant="body2" color="text.secondary">Try a broader department, type, or date range.</Typography>
                </Box>
              )}
            </Stack>
          </ChartCard>
        </Grid>

        <Grid item xs={12} lg={6}>
          <ChartCard title="Saved Reports" subtitle="Your custom query definitions">
            <Stack spacing={1.5}>
              {savedReports && savedReports.length ? savedReports.map((saved) => (
                <Box key={saved.id} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography fontWeight={700}>{saved.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Type: {saved.filters.type} · Dept: {saved.filters.department} · Range: {saved.filters.dateRange}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">Saved {formatDateTime(saved.createdAt)}</Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <Button size="small" variant="outlined" onClick={() => handleApplySavedReport(saved.filters)}>Apply</Button>
                      <Button size="small" color="error" onClick={() => dispatch(deleteSavedReport(saved.id))}>Delete</Button>
                    </Stack>
                  </Stack>
                </Box>
              )) : (
                <Box sx={{ p: 3, borderRadius: 3, border: '1px dashed', borderColor: 'divider' }}>
                  <Typography fontWeight={700}>No saved reports.</Typography>
                  <Typography variant="body2" color="text.secondary">Name and save your filter settings above to access them quickly.</Typography>
                </Box>
              )}
            </Stack>
          </ChartCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
