import { Box, Container, Grid, Typography, Stack } from '@mui/material';

export default function AuthLayout({ children }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        py: 4,
        background:
          'radial-gradient(circle at top left, rgba(37, 99, 235, 0.35), transparent 30%), radial-gradient(circle at bottom right, rgba(16, 185, 129, 0.25), transparent 30%), linear-gradient(135deg, #07111f 0%, #0f172a 55%, #111827 100%)',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={6}>
            <Stack spacing={3} sx={{ color: '#F8FAFC' }}>
              <Typography variant="overline" sx={{ letterSpacing: 3, color: '#93C5FD' }}>
                Enterprise Governance Platform
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, lineHeight: 1.05 }}>
                Secure, scalable control for governance, risk, compliance, and procurement.
              </Typography>
              <Typography variant="h6" sx={{ color: 'rgba(226, 232, 240, 0.82)', maxWidth: 520 }}>
                Phase 1 establishes the authentication foundation, routing, theme system, and responsive enterprise shell.
              </Typography>
            </Stack>
          </Grid>
          <Grid item xs={12} md={6}>
            {children}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
