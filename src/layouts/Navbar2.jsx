import React from 'react';
import { Box, Typography, Button, Stack, IconButton, useTheme, useMediaQuery } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import { Link, useNavigate } from 'react-router-dom';
import offmarketLogo from '../assets/offmarket-logo.png'; // Assuming the logo is here
import { useApp } from '../context/AppContext';

const Navbar2 = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const { logout } = useApp();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleLogout = () => {
    // Remove token and update context
    logout();
    // Navigate to home page
    navigate('/');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        px: 3, // Add some horizontal padding
        py: 1, // Add some vertical padding
        bgcolor: '#fff', // White background
        borderBottom: '1px solid #e0e0e0', 
      }}
    >

      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        {isMobile && (
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onMenuClick}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        )}
        <Link to="/" style={{ textDecoration: 'none' }}>
          <Box
            component="img"
            src={offmarketLogo}
            alt="Deals Off Market Logo"
            sx={{
              height: 50, 
              width:60,
              borderRadius:1,
              objectFit:"cotain",
              cursor: 'pointer',
            }}
          />
        </Link>
      </Box>

    
      <Stack direction="row" spacing={3} alignItems="center">
        <Button
          color="primary" 
          startIcon={<PersonIcon />}
          sx={{
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': { bgcolor: 'transparent' }, 
          }}
          onClick={() => navigate('/user/profile')}
        >
          My Profile
        </Button>
        <Button
          color="primary" 
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': { bgcolor: 'transparent' }, 
          }}
        >
          Log Out
        </Button>
      </Stack>
    </Box>
  );
};

export default Navbar2; 