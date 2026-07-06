import { Box, Pagination as MuiPagination, Stack, Typography } from '@mui/material';

export default function Pagination({ page, count, onChange, totalLabel }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={2}
      sx={{ pt: 2 }}
    >
      <Typography variant="body2" color="text.secondary">
        {totalLabel}
      </Typography>
      <Box>
        <MuiPagination page={page} count={count} onChange={onChange} color="primary" shape="rounded" />
      </Box>
    </Stack>
  );
}
