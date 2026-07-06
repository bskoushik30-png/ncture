import { Paper } from '@mui/material';

export default function GlassCard({ children, sx = {} }) {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 4,
        p: 3,
        background:
          'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.68) 100%)',
        ...sx,
      }}
    >
      {children}
    </Paper>
  );
}
