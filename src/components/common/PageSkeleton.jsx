import { Skeleton, Stack, Card, CardContent } from '@mui/material';

export default function PageSkeleton() {
  return (
    <Stack spacing={2.5} aria-busy="true" aria-label="Loading page content">
      <Card elevation={0} sx={{ minHeight: 120, borderRadius: 4 }}>
        <CardContent>
          <Skeleton variant="text" width="45%" height={40} />
          <Skeleton variant="text" width="65%" height={24} sx={{ mt: 1.5 }} />
        </CardContent>
      </Card>
      <Card elevation={0} sx={{ minHeight: 420, borderRadius: 4 }}>
        <CardContent>
          <Stack spacing={1.5}>
            <Skeleton variant="text" width="30%" height={32} />
            <Skeleton variant="rounded" width="100%" height={14} />
            <Skeleton variant="rounded" width="90%" height={14} />
            <Skeleton variant="rounded" width="95%" height={14} />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
