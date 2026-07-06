import { Box, Button, Grid, Stack, Switch, TextField, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import ChartCard from '../../../components/common/ChartCard';
import PageHeader from '../../../components/common/PageHeader';
import { toggleMode } from '../../../store/uiSlice';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { mode } = useSelector((state) => state.ui);

  return (
    <Stack spacing={3}>
      <PageHeader title="Settings" subtitle="Profile, security, preferences, and theme configuration." />

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <ChartCard title="Profile" subtitle="Account information">
            <Stack spacing={1.5}>
              <TextField label="Name" value={user?.name || ''} disabled />
              <TextField label="Email" value={user?.email || ''} disabled />
              <TextField label="Role" value={user?.role || ''} disabled />
            </Stack>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <ChartCard title="Preferences" subtitle="Display and workflow settings">
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography fontWeight={700}>Dark Mode</Typography>
                  <Typography variant="body2" color="text.secondary">Toggle between light and dark enterprise themes.</Typography>
                </Box>
                <Switch checked={mode === 'dark'} onChange={() => dispatch(toggleMode())} />
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography fontWeight={700}>Email Alerts</Typography>
                  <Typography variant="body2" color="text.secondary">Notify on approvals, escalations, and new tasks.</Typography>
                </Box>
                <Switch defaultChecked />
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography fontWeight={700}>Security Lock</Typography>
                  <Typography variant="body2" color="text.secondary">Require session re-authentication after inactivity.</Typography>
                </Box>
                <Switch defaultChecked />
              </Stack>
            </Stack>
          </ChartCard>
        </Grid>
      </Grid>

      <ChartCard title="Security" subtitle="Session and credential controls">
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button variant="outlined">Change Password</Button>
          <Button variant="outlined">Session History</Button>
          <Button variant="contained">Save Settings</Button>
        </Stack>
      </ChartCard>
    </Stack>
  );
}
