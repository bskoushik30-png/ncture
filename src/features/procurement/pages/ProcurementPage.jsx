import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Grid, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ChartCard from '../../../components/common/ChartCard';
import ConfirmationDialog from '../../../components/common/ConfirmationDialog';
import DataTable from '../../../components/common/DataTable';
import EmptyState from '../../../components/common/EmptyState';
import ErrorState from '../../../components/common/ErrorState';
import FilterPanel from '../../../components/common/FilterPanel';
import FormInput from '../../../components/common/FormInput';
import KpiCard from '../../../components/common/KpiCard';
import Loader from '../../../components/common/Loader';
import Modal from '../../../components/common/Modal';
import PageHeader from '../../../components/common/PageHeader';
import Pagination from '../../../components/common/Pagination';
import SearchBar from '../../../components/common/SearchBar';
import StatusChip from '../../../components/common/StatusChip';
import procurementService from '../../../services/procurementService';
import { procurementRequestSchema } from '../../../utils/enterpriseSchemas';
import { downloadCsv, formatCurrency, formatDateTime } from '../../../utils/enterpriseFormatters';
import {
  addProcurementRequest,
  clearProcurementError,
  setProcurementPriority,
  setProcurementSearch,
  setProcurementSort,
  setProcurementStatus,
} from '../../../store/procurementSlice';

const columns = [
  { id: 'id', label: 'Request ID', sortable: true },
  { id: 'title', label: 'Title', sortable: true, render: (row) => <Typography fontWeight={700}>{row.title}</Typography> },
  { id: 'department', label: 'Department', sortable: true },
  { id: 'vendor', label: 'Vendor', sortable: true },
  { id: 'amount', label: 'Amount', sortable: true, render: (row) => formatCurrency(row.amount, row.currency) },
  { id: 'status', label: 'Status', render: (row) => <StatusChip status={row.status} /> },
  { id: 'submittedAt', label: 'Submitted', sortable: true, render: (row) => formatDateTime(row.submittedAt) },
  {
    id: 'actions',
    label: 'Action',
    render: (row) => (
      <Button component={RouterLink} to={`/procurement/${row.id}`} size="small" variant="text">
        View
      </Button>
    ),
  },
];

const priorityOptions = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Critical', label: 'Critical' },
];

export default function ProcurementPage() {
  const dispatch = useDispatch();
  const { items, filters, sortBy, sortDirection, loading, error } = useSelector((state) => state.procurement);
  const [page, setPage] = useState(1);
  const [openCreate, setOpenCreate] = useState(false);
  const [exportConfirm, setExportConfirm] = useState(false);
  const rowsPerPage = 5;

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    resolver: yupResolver(procurementRequestSchema),
    defaultValues: {
      title: '',
      requester: '',
      department: '',
      vendor: '',
      amount: '',
      priority: 'Medium',
    },
  });

  const filteredItems = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !searchTerm ||
        [item.id, item.title, item.requester, item.department, item.vendor].some((field) => String(field).toLowerCase().includes(searchTerm));
      const matchesStatus = filters.status === 'All' || item.status === filters.status;
      const matchesPriority = filters.priority === 'All' || item.priority === filters.priority;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [filters.priority, filters.search, filters.status, items]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((left, right) => {
      const aValue = String(left[sortBy] ?? '').toLowerCase();
      const bValue = String(right[sortBy] ?? '').toLowerCase();
      return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
    });
  }, [filteredItems, sortBy, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedItems.length / rowsPerPage));
  const currentRows = sortedItems.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const summary = [
    { label: 'Total Requests', value: items.length, tone: 'primary', delta: 'All workloads' },
    { label: 'Pending', value: items.filter((item) => item.status === 'Pending').length, tone: 'warning', delta: 'Awaiting review' },
    { label: 'Approved', value: items.filter((item) => item.status === 'Approved').length, tone: 'success', delta: 'Completed flows' },
    { label: 'Rejected', value: items.filter((item) => item.status === 'Rejected').length, tone: 'error', delta: 'Closed requests' },
  ];

  const handleSort = (columnId) => {
    const nextDirection = sortBy === columnId && sortDirection === 'asc' ? 'desc' : 'asc';
    dispatch(setProcurementSort({ sortBy: columnId, sortDirection: nextDirection }));
  };


  const handleFilterChange = (field, value) => {
    if (field === 'status') {
      dispatch(setProcurementStatus(value));
    }
    if (field === 'priority') {
      dispatch(setProcurementPriority(value));
    }
    setPage(1);
  };

  const onCreate = async (values) => {
    const created = await procurementService.createRequest({
      ...values,
      amount: Number(values.amount),
      status: 'Pending',
      currency: 'USD',
      submittedAt: new Date().toISOString(),
    });
    dispatch(addProcurementRequest(created.data || created));
    reset();
    setOpenCreate(false);
  };

  const handleExport = async () => {
    const csvRows = await procurementService.exportRequestsCsv();
    downloadCsv('procurement-requests.csv', csvRows.data || csvRows);
    setExportConfirm(false);
  };

  if (loading) {
    return <Loader label="Loading procurement requests" />;
  }

  if (error) {
    return <ErrorState title="Procurement unavailable" message={error} onRetry={() => dispatch(clearProcurementError())} />;
  }

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', lg: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', lg: 'center' }} spacing={2}>
        <PageHeader
          title="Procurement Center"
          subtitle="Manage request intake, approvals, export controls, and request history."
        />
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button variant="outlined" onClick={() => setExportConfirm(true)}>
            Export CSV
          </Button>
          <Button variant="contained" onClick={() => setOpenCreate(true)}>
            Create Request
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={2.5}>
        {summary.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <KpiCard {...item} value={item.value} delta={item.delta} />
          </Grid>
        ))}
      </Grid>

      <ChartCard title="Request Pipeline" subtitle="Track current request volume and disposition">
        <Stack spacing={2}>
          <SearchBar
            value={filters.search}
            onChange={(event) => dispatch(setProcurementSearch(event.target.value))}
            placeholder="Search by request, requester, vendor"
            ariaLabel="Search procurement requests"
          />
          <FilterPanel
            filters={filters}
            onFilterChange={handleFilterChange}
            firstKey="status"
            secondKey="priority"
            firstLabel="Status"
            secondLabel="Priority"
            firstOptions={['All', 'Approved', 'Pending', 'Rejected']}
            secondOptions={['All', 'High', 'Medium', 'Low']}
          />
          {currentRows.length ? (
            <>
              <DataTable columns={columns} rows={currentRows} sortBy={sortBy} sortDirection={sortDirection} onSort={handleSort} />
              <Pagination page={page} count={totalPages} onChange={(_, value) => setPage(value)} totalLabel={`${sortedItems.length} requests found`} />
            </>
          ) : (
            <EmptyState title="No matching requests" description="Broaden your filters or search terms to view procurement records." />
          )}
        </Stack>
      </ChartCard>

      <Modal open={openCreate} title="Create Request" onClose={() => setOpenCreate(false)}>
        <Stack component="form" spacing={1.5} onSubmit={handleSubmit(onCreate)} sx={{ pt: 1 }}>
          <FormInput control={control} name="title" label="Request Title" />
          <FormInput control={control} name="requester" label="Requester" />
          <FormInput control={control} name="department" label="Department" />
          <FormInput control={control} name="vendor" label="Vendor" />
          <FormInput control={control} name="amount" label="Amount" type="number" />
          <FormInput control={control} name="priority" label="Priority" select options={priorityOptions} />
          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ pt: 1 }}>
            <Button type="button" variant="outlined" onClick={() => setOpenCreate(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              Submit
            </Button>
          </Stack>
        </Stack>
      </Modal>

      <ConfirmationDialog
        open={exportConfirm}
        title="Export procurement data"
        description="This will export the current procurement request dataset as CSV."
        confirmLabel="Export"
        onConfirm={handleExport}
        onCancel={() => setExportConfirm(false)}
      />
    </Stack>
  );
}

