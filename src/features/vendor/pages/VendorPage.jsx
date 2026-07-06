import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Chip, Grid, Stack, Typography } from '@mui/material';
import ChartCard from '../../../components/common/ChartCard';
import DataTable from '../../../components/common/DataTable';
import EmptyState from '../../../components/common/EmptyState';
import KpiCard from '../../../components/common/KpiCard';
import PageHeader from '../../../components/common/PageHeader';
import Pagination from '../../../components/common/Pagination';
import SearchBar from '../../../components/common/SearchBar';
import StatusChip from '../../../components/common/StatusChip';
import { setVendorCategory, setVendorSearch, setVendorStatus } from '../../../store/vendorSlice';

const columns = [
  { id: 'name', label: 'Vendor', sortable: true, render: (row) => <Typography fontWeight={700}>{row.name}</Typography> },
  { id: 'category', label: 'Category', sortable: true },
  { id: 'status', label: 'Status', render: (row) => <StatusChip status={row.status} /> },
  { id: 'riskScore', label: 'Risk Score', sortable: true },
  { id: 'contact', label: 'Contact', sortable: true },
  {
    id: 'actions',
    label: 'Action',
    render: (row) => (
      <Button component={RouterLink} to={`/vendors/${row.id}`} size="small" variant="text">
        View
      </Button>
    ),
  },
];

export default function VendorPage() {
  const dispatch = useDispatch();
  const { items, filters } = useSelector((state) => state.vendors);
  const { search, status, category } = filters;
  const [page, setPage] = useState(1);
  const rowsPerPage = 5;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((vendor) => {
      const matchesSearch = !term || [vendor.name, vendor.category, vendor.contact, vendor.email].some((field) => field.toLowerCase().includes(term));
      const matchesStatus = status === 'All' || vendor.status === status;
      const matchesCategory = category === 'All' || vendor.category === category;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [category, items, search, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const rows = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const categories = ['All', ...new Set(items.map((vendor) => vendor.category))];
  const stats = [
    { label: 'Vendor Count', value: items.length, tone: 'primary', delta: 'Registered partners' },
    { label: 'Active', value: items.filter((vendor) => vendor.status === 'Active').length, tone: 'success', delta: 'Fully approved' },
    { label: 'Under Review', value: items.filter((vendor) => vendor.status === 'Under Review').length, tone: 'warning', delta: 'Awaiting checks' },
    { label: 'Avg. Risk Score', value: Math.round(items.reduce((sum, vendor) => sum + vendor.riskScore, 0) / items.length), tone: 'secondary', delta: 'Lower is better' },
  ];

  return (
    <Stack spacing={3}>
      <PageHeader title="Vendor Governance" subtitle="Supplier onboarding, risk awareness, documents, and contact management." />

      <Grid container spacing={2.5}>
        {stats.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <KpiCard {...item} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <ChartCard title="Vendor List" subtitle="Search and open vendor records">
            <Stack spacing={2.5}>
              <SearchBar value={search} onChange={(event) => { dispatch(setVendorSearch(event.target.value)); setPage(1); }} placeholder="Search vendor, contact, email" />
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Button variant={status === 'All' ? 'contained' : 'outlined'} onClick={() => { dispatch(setVendorStatus('All')); setPage(1); }}>All Status</Button>
                <Button variant={status === 'Active' ? 'contained' : 'outlined'} onClick={() => { dispatch(setVendorStatus('Active')); setPage(1); }}>Active</Button>
                <Button variant={status === 'Under Review' ? 'contained' : 'outlined'} onClick={() => { dispatch(setVendorStatus('Under Review')); setPage(1); }}>Under Review</Button>
                <Button variant={status === 'Inactive' ? 'contained' : 'outlined'} onClick={() => { dispatch(setVendorStatus('Inactive')); setPage(1); }}>Inactive</Button>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {categories.map((item) => (
                  <Chip key={item} label={item} onClick={() => { dispatch(setVendorCategory(item)); setPage(1); }} color={category === item ? 'primary' : 'default'} variant={category === item ? 'filled' : 'outlined'} />
                ))}
              </Stack>
              {rows.length ? (
                <>
                  <DataTable columns={columns} rows={rows} sortBy="name" sortDirection="asc" onSort={() => undefined} />
                  <Pagination page={page} count={totalPages} onChange={(_, value) => setPage(value)} totalLabel={`${filtered.length} vendors found`} />
                </>
              ) : (
                <EmptyState title="No vendors found" description="Try adjusting your search or filters." />
              )}
            </Stack>
          </ChartCard>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Stack spacing={2.5}>
            <ChartCard title="Vendor Dashboard" subtitle="Operational signals">
              <Stack spacing={1.5}>
                {items.slice(0, 3).map((vendor) => (
                  <Stack key={vendor.id} spacing={0.25} sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover' }}>
                    <Typography fontWeight={700}>{vendor.name}</Typography>
                    <Typography variant="body2" color="text.secondary">Risk Score: {vendor.riskScore}</Typography>
                  </Stack>
                ))}
              </Stack>
            </ChartCard>
            <ChartCard title="Risk Distribution" subtitle="Cross-module supplier risk">
              <Stack spacing={1.5}>
                {['Low exposure', 'Moderate exposure', 'High exposure'].map((label, index) => (
                  <Stack key={label} direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 1.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography>{label}</Typography>
                    <Chip label={`${index === 0 ? 54 : index === 1 ? 29 : 17}%`} size="small" />
                  </Stack>
                ))}
              </Stack>
            </ChartCard>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
}
