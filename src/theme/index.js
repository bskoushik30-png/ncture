import { createTheme } from '@mui/material/styles';

const buildTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: '#2563EB',
      },
      secondary: {
        main: '#10B981',
      },
      background: {
        default: mode === 'dark' ? '#07111f' : '#f4f7fb',
        paper: mode === 'dark' ? 'rgba(9, 18, 34, 0.82)' : 'rgba(255, 255, 255, 0.8)',
      },
      text: {
        primary: mode === 'dark' ? '#E5EEF9' : '#0F172A',
        secondary: mode === 'dark' ? '#AFC0D6' : '#475569',
      },
    },
    shape: {
      borderRadius: 18,
    },
    spacing: 8,
    typography: {
      fontFamily: ['Inter', 'system-ui', 'sans-serif'].join(','),
      h4: {
        fontWeight: 800,
      },
      h5: {
        fontWeight: 800,
      },
      button: {
        textTransform: 'none',
        fontWeight: 700,
      },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backdropFilter: 'blur(18px)',
            border: mode === 'dark' ? '1px solid rgba(148, 163, 184, 0.18)' : '1px solid rgba(37, 99, 235, 0.08)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            boxShadow: 'none',
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
          fullWidth: true,
        },
      },
    },
  });

export const getTheme = (mode = 'light') => buildTheme(mode);
