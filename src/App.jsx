import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import AppRouter from './router';
import {useApp} from "./context/AppContext";
import Loader from './components/HomePage-Component/Loader';

function App() {
  const appState = useApp();

  if(appState.loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100vw' }}>
        <Loader message="Loading..." size={170} fontSize={222} />
      </div>
    );
  }

  if(appState.authError) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100vw', fontFamily: 'sans-serif', textAlign: 'center', padding: 16 }}>
        <h2 style={{ margin: 0 }}>We couldn't reach the server</h2>
        <p style={{ margin: 0, color: '#555' }}>Your session is safe. Please check your connection and try again.</p>
        <button onClick={appState.retryInit} style={{ padding: '10px 22px', borderRadius: 8, border: 0, background: '#b88b38', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Retry</button>
        <button onClick={appState.continueAsGuest} style={{ padding: 6, border: 0, background: 'transparent', color: '#777', textDecoration: 'underline', cursor: 'pointer' }}>Sign out and continue as guest</button>
      </div>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppRouter/>
    </ThemeProvider>
  );
}

export default App;
