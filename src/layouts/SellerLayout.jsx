import React, { useState } from 'react';
import { Box, CssBaseline } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Navbar2 from './Navbar2'; // Import the new Navbar2 component
import SellerSidebar from './SellerSidebar'; // Import the separate SellerSidebar component

const drawerWidth = 230; // Define sidebar width

const SellerLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <CssBaseline />
      {/* Sidebar */}
      <SellerSidebar mobileOpen={mobileOpen} onDrawerToggle={handleDrawerToggle} />

      {/* Content Area — fixed viewport height; the inner content scrolls,
          not the whole page (each section manages its own scroll). */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Navbar2 onMenuClick={handleDrawerToggle} />
        <Box sx={{ flex: 1, minHeight: 0, p: 3, backgroundColor: "#D9D9D9", overflowY: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default SellerLayout; 