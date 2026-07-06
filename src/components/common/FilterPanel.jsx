import { MenuItem, Paper, Stack, TextField } from '@mui/material';

export default function FilterPanel({
  filters,
  onFilterChange,
  firstKey = 'status',
  secondKey = 'department',
  firstLabel = 'Status',
  secondLabel = 'Department',
  firstOptions = [],
  secondOptions = [],
  statusOptions = [],
  departmentOptions = [],
}) {
  const resolvedFirstOptions = firstOptions.length ? firstOptions : statusOptions;
  const resolvedSecondOptions = secondOptions.length ? secondOptions : departmentOptions;

  return (
    <Paper elevation={0} sx={{ p: 2.5 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField
          select
          label={firstLabel}
          value={filters[firstKey]}
          onChange={(event) => onFilterChange(firstKey, event.target.value)}
          sx={{ minWidth: 180 }}
        >
          {resolvedFirstOptions.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={secondLabel}
          value={filters[secondKey]}
          onChange={(event) => onFilterChange(secondKey, event.target.value)}
          sx={{ minWidth: 180 }}
        >
          {resolvedSecondOptions.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
    </Paper>
  );
}
