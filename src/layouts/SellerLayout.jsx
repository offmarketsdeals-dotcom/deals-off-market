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
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      {/* Sidebar */}
      <SellerSidebar mobileOpen={mobileOpen} onDrawerToggle={handleDrawerToggle} />

      {/* Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          overflowY: 'auto',
        }}
      >
        <Navbar2 onMenuClick={handleDrawerToggle} /> 
        <Box sx={{ p: 3,backgroundColor:"#D9D9D9" ,minHeight:"100vh"}}>
          <Outlet /> 
        </Box>
      </Box>
    </Box>
  );
};

export default SellerLayout; 