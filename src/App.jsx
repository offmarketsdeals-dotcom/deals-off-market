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

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppRouter/>
    </ThemeProvider>
  );
}

export default App;
