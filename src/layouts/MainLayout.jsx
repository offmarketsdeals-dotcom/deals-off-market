import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Footer from '../components/HomePage-Component/Footer';
import ScrollToTop from '../components/ScrollToTop';
import VipPopup from '../components/VipPopup';

const MainLayout = () => {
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
        width: '100%'
      }}>
        <Outlet />
      </Box>
      <Footer />
      <VipPopup />
    </Box>
  );
};

export default MainLayout; 