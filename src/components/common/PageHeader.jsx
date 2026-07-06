import { Stack, Typography } from '@mui/material';

export default function PageHeader({ title, subtitle }) {
  return (
    <Stack spacing={1}>
      <Typography variant="h4">{title}</Typography>
      {subtitle ? (
        <Typography variant="body1" color="text.secondary">
          {subtitle}
        </Typography>
      ) : null}
    </Stack>
  );
}
