import { AppBar, Toolbar, Button, Box, IconButton, useMediaQuery, useTheme, Drawer, List, ListItem, ListItemText } from '@mui/material';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import offMarketLogo from '../assets/offmarket-logo.png';
import { useState } from 'react';

const Navbar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/home' || location.pathname === '/'; // Consider root path also home
  
  // Check if user is authenticated
  const isAuthenticated = !!localStorage.getItem('token');

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogout = () => {
    // Remove token from localStorage
    localStorage.removeItem('token');
    // Navigate to login page and reload to clear context
    window.location.href = '/login';
  };

  const handleSubscribeClick = () => {
    if (isHomePage) {
      // If on home page, scroll to subscribe section
      const subscribeSection = document.getElementById('subscribe');
      if (subscribeSection) {
        subscribeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      // If not on home page, navigate to home with scroll instruction
      navigate('/', { state: { scrollTo: 'subscribe-section' } });
    }
    // Close mobile drawer if open
    if (drawerOpen) {
      setDrawerOpen(false);
    }
  };

  const navLinks = [
    { title: 'Dashboard', path: '/user' },
    { title: 'Search', path: '/search' },
    { title: 'Contact', path: '/contact' },
  ];

  return (
    <AppBar 
      position={isHomePage ? 'absolute' : 'static'}
      sx={{ 
        backgroundColor: isHomePage ? 'transparent !important' : 'white !important',
        bgcolor: isHomePage ? 'transparent' : 'white',
        boxShadow: isHomePage ? 'none' : '0px 2px 4px rgba(0, 0, 0, 0.1)',
        zIndex: 1100 
      }}
    >
      <Toolbar>
        <Box sx={{ flexGrow: 1, ml: 1.5, mt: 1 }}>
          <RouterLink to="/">
            <img 
              src={offMarketLogo} 
              alt="Deals OffMarket Logo" 
              style={{ 
                height:55, 
                width:60,
                backgroundColor:"#fff" ,
                borderRadius: 3,
              }} 
            />
          </RouterLink>
        </Box>

        {/* Desktop Navigation */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 5, mt: 1 }}>
          {navLinks.map((link) => (
            <Button 
              key={link.title} 
              component={RouterLink} 
              to={link.path} 
              sx={{ 
                color: isHomePage ? 'white' : 'text.primary',
                '&:hover': {
                  color: isHomePage ? 'rgba(255, 255, 255, 0.8)' : 'primary.main'
                }
              }}
            >
              {link.title}
            </Button>
          ))}
          <Button 
            onClick={handleSubscribeClick}
            sx={{ 
              color: isHomePage ? 'white' : 'text.primary',
              '&:hover': {
                color: isHomePage ? 'rgba(255, 255, 255, 0.8)' : 'primary.main'
              }
            }}
          >
            Subscribe
          </Button>
          {isAuthenticated ? (
            <Button 
              variant="contained" 
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              sx={{ 
                ml: 2, 
                bgcolor: '#C49A00', 
                color: '#fff', 
                '&:hover': { bgcolor: '#a17d00' } 
              }}
            >
              Log Out
            </Button>
          ) : (
            <Button 
              variant="contained" 
              component={RouterLink} 
              to="/login" 
              sx={{ 
                ml: 2, 
                bgcolor: '#C49A00', 
                color: '#fff', 
                '&:hover': { bgcolor: '#a17d00' } 
              }}
            >
              Sign in
            </Button>
          )}
        </Box>

        {/* Mobile Menu Button */}
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="end"
            onClick={handleDrawerToggle}
            sx={{ color: isHomePage ? 'white' : 'text.primary' }}
          >
            <MenuIcon />
          </IconButton>
        </Box>
      </Toolbar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        sx={{
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 250 },
        }}
      >
        <Box
          sx={{ textAlign: 'center', mt: 2 }}
          role="presentation"
          onClick={handleDrawerToggle}
          onKeyDown={handleDrawerToggle}
        >
          <List>
            {navLinks.map((link) => (
              <ListItem key={link.title} component={RouterLink} to={link.path}>
                <ListItemText primary={link.title} />
              </ListItem>
            ))}
            <ListItem>
              <Button 
                fullWidth 
                onClick={handleSubscribeClick}
                sx={{ color: 'text.primary', '&:hover': { color: 'primary.main' } }}
              >
                Subscribe
              </Button>
            </ListItem>
            {isAuthenticated ? (
              <ListItem>
                <Button 
                  variant="contained" 
                  fullWidth 
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                  sx={{ bgcolor: '#C49A00', color: '#fff', '&:hover': { bgcolor: '#a17d00' } }}
                >
                  Log Out
                </Button>
              </ListItem>
            ) : (
              <ListItem component={RouterLink} to="/login">
                <Button variant="contained" fullWidth sx={{ bgcolor: '#C49A00', color: '#fff', '&:hover': { bgcolor: '#a17d00' } }}>
                  Sign in
                </Button>
              </ListItem>
            )}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default Navbar; 