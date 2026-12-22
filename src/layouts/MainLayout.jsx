import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import TopNavLayout from './TopNavLayout';
import Footer from '../components/HomePage-Component/Footer';
import ScrollToTop from '../components/ScrollToTop';
// VIP popup temporarily DISABLED at client's request (2026-06-04) until SMS /
// GHL Toll-Free Verification is approved. Re-enable by uncommenting the import
// and the <VipPopup /> usage below.
// import VipPopup from '../components/VipPopup';

const MainLayout = () => {
  const { pathname } = useLocation();
  // Signed-in users see Browse inside the same top-nav shell as the rest of the app.
  if (pathname === '/search' && localStorage.getItem('token')) {
    return (<><ScrollToTop /><TopNavLayout><Outlet /></TopNavLayout></>);
  }
  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      minHeight: '100vh',
      overflowX: 'clip',
    }}>
      <ScrollToTop />
      <Box component="main" sx={{
        flexGrow: 1,
        width: '100%',
        // Reserve a full screen so short/loading states never pull the footer
        // up and make the layout jump when content arrives.
        minHeight: '100vh',
        '@supports (height: 100dvh)': { minHeight: '100dvh' },
      }}>
        <Outlet />
      </Box>
      <Footer />
      {/* <VipPopup /> — disabled until GHL/SMS approval (see import note above) */}
    </Box>
  );
};

export default MainLayout; 