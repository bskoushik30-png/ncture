import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { getTheme } from './theme';
import AppRoutes from './routes';
import GlobalErrorBoundary from './components/common/GlobalErrorBoundary';

export default function App() {
  const mode = useSelector((state) => state.ui.mode);
  const theme = useMemo(() => getTheme(mode), [mode]);

  return (
    <GlobalErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AppRoutes />
      </ThemeProvider>
    </GlobalErrorBoundary>
  );
}
