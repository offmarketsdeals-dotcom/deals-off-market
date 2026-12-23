import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#B68A37',
      light: '#EFD58A',
      dark: '#7B5A1F',
    },
    secondary: {
      main: '#EAEAEA',
      light: '#ba68c8',
      dark: '#7b1fa2',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
    text:{

      primary:"#000",
      secondary:"#6C6C6C"
    }
  },
  typography: {
    fontFamily: ['Inter', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'].join(','),
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
        containedPrimary: {
          background: 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)',
          color: '#161616',
        },
      },
    },
    MuiContainer: {
      styleOverrides: {
        maxWidthLg: {
          '@media (min-width: 1200px)': {
            maxWidth: 1520,
          },
          '@media (min-width: 1600px)': {
            maxWidth: 1600,
          },
        },
      },
    },
  },
});

export default theme; 