import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Footer from '../components/HomePage-Component/Footer';
import ScrollToTop from '../components/ScrollToTop';

const MainLayout = () => {
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column',
      width: '100%',
      minHeight: '100vh',
      overflowX: 'hidden',
    }}>
      <ScrollToTop />
      <Box component="main" sx={{ 
        flexGrow: 1,
        width: '100%'
      }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  );
};

export default MainLayout; 