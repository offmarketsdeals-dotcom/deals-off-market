import React, { useEffect, useState } from 'react';
import { Box, CssBaseline, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider, Drawer, useTheme, useMediaQuery } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InboxIcon from '@mui/icons-material/Inbox';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import NotificationsIcon from '@mui/icons-material/Notifications';
import AddHomeWorkIcon from '@mui/icons-material/AddHomeWork';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ChatIcon from "@mui/icons-material/Chat";
import GroupsIcon from '@mui/icons-material/Groups';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';



import HelpIcon from '@mui/icons-material/Help';
import LogoutIcon from '@mui/icons-material/Logout';
import { Link, useNavigate } from 'react-router-dom';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useApp } from '../context/AppContext';
import apiService from '../api/api_service';
import Badge from '@mui/material/Badge';
import CircularProgress from '@mui/material/CircularProgress';

const drawerWidth = 240; // Define sidebar width

const SellerSidebar = ({ mobileOpen, onDrawerToggle }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user, logout } = useApp();
  const [notifUnread, setNotifUnread] = useState(false);
  const [notifLoading, setNotifLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchNotifications = () => {
      setNotifLoading(true);
      apiService.getNotifications({ page: 1, limit: 20 })
        .then(res => {
          const notifications = res.data || [];
          setNotifUnread(notifications.some(n => !n.isRead));
        })
        .catch(() => setNotifUnread(false))
        .finally(() => setNotifLoading(false));
    };
    fetchNotifications();
    // Listen for custom event to refresh notifications
    const handler = () => fetchNotifications();
    window.addEventListener('refreshNotifications', handler);
    // Optionally, poll every 30s for real-time badge update
    const interval = setInterval(fetchNotifications, 30000);
    return () => { mounted = false; clearInterval(interval); window.removeEventListener('refreshNotifications', handler); };
  }, []);

  const handleLogout = () => {
    // Use the logout function from context to properly clear auth state
    logout();
    // Navigate to login page
    navigate('/login');
  };

  const drawerContent = (
    <Box
      component="nav"
      sx={{
        width: { sm: drawerWidth },
        flexShrink: { sm: 0 },
        minHeight: '100vh', // Full height
        bgcolor: 'primary.dark', // Dark background
        color: 'white', // White text for readability
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'relative',
      }}
    >
      <Box sx={{ textAlign: 'center', py: 1 }}>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', mb: 0.5,p:2 }}>
           
          {/* If the user has a real profile picture (Google sign-in
              populates this via imgUrl) render the actual image. If
              not, fall back to the user's initial inside a gold circle
              — NOT a random stock photo (the prior hardcoded unsplash
              URL made other users feel logged in as someone else). */}
          {user?.imgUrl || user?.avatar ? (
            <Box
              component="img"
              src={user.imgUrl || user.avatar}
              alt={user?.name || 'User'}
              referrerPolicy="no-referrer"
              sx={{
                width: 55,
                height: 55,
                objectFit: 'cover',
                borderRadius: '50%',
                mb: 1,
                border: '2px solid rgba(239, 213, 138, 0.35)',
              }}
            />
          ) : (
            <Box
              sx={{
                width: 55,
                height: 55,
                borderRadius: '50%',
                mb: 1,
                bgcolor: '#7B5A1F',
                color: '#EFD58A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1.4rem',
                border: '2px solid rgba(239, 213, 138, 0.35)',
              }}
            >
              {((user?.name || user?.firstName || 'U').trim()[0] || 'U').toUpperCase()}
            </Box>
          )}
          <Typography variant="subtitle1" color="inherit" fontSize={14}>{user?.name || 'User'}</Typography> 
        </Box>
        <Divider sx={{ my: 0.5, bgcolor: 'rgba(255,255,255,0.1)' }} />
      </Box>
      <Box sx={{ flex: 1, overflowY: 'auto', pb: 8 }}>
        <List>
          {[ 'Dashboard', 'Inbox', 'My Properties', 'My Watchlist', 'My Profile', 'Notifications', 'Post a Property for Sale' ,'My Buy Box', 'My Buyers', 'Subscription'].map((text, index) => (
            <ListItem key={text} disablePadding>
              {text === 'Dashboard' ? (
                <ListItemButton 
                  component={Link} 
                  to="/user" 
                  onClick={onDrawerToggle}
                  sx={{ '&:hover': { bgcolor: 'primary.light' } }}
                >
                   <ListItemIcon sx={{ color: 'white', minWidth: 30 }}> 
                  {index === 0 && <DashboardIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 1 && <InboxIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 2 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 3 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 4 && <PersonIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 5 && <NotificationsIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 6 && <AddHomeWorkIcon sx={{ fontSize: '1.1rem' }} />} 
                </ListItemIcon>
                <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} /> 
                </ListItemButton>
              ) : text === 'Inbox' ? (
                <ListItemButton 
                  component={Link} 
                  to="/user/inbox" 
                  onClick={onDrawerToggle}
                  sx={{ '&:hover': { bgcolor: 'primary.light' } }}
                >
                   <ListItemIcon sx={{ color: 'white', minWidth: 30 }}> 
                  {index === 0 && <DashboardIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 1 && <InboxIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 2 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 3 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 4 && <PersonIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 5 && <NotificationsIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 6 && <AddHomeWorkIcon sx={{ fontSize: '1.1rem' }} />} 
                </ListItemIcon>
                <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} /> 
                </ListItemButton>
              ) : text === 'My Properties' ? (
                <ListItemButton 
                  component={Link} 
                  to="/user/properties" 
                  onClick={onDrawerToggle}
                  sx={{ '&:hover': { bgcolor: 'primary.light' } }}
                >
                   <ListItemIcon sx={{ color: 'white', minWidth: 30 }}> 
                  {index === 0 && <DashboardIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 1 && <InboxIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 2 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 3 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 4 && <PersonIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 5 && <NotificationsIcon sx={{ fontSize: '1.1rem' }} />} 
                  {index === 6 && <AddHomeWorkIcon sx={{ fontSize: '1.1rem' }} />} 
              
                </ListItemIcon>
                <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} /> 
                </ListItemButton>
              ) : text === 'My Watchlist' ? (
                <ListItemButton 
                  component={Link} 
                  to="/user/watchlist" 
                  onClick={onDrawerToggle}
                  sx={{ '&:hover': { bgcolor: 'primary.light' } }}
                >
                   <ListItemIcon sx={{ color: 'white', minWidth: 30 }}> 
                <FavoriteBorderIcon sx={{ fontSize: '1.1rem' }} />
              </ListItemIcon>
              <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} /> 
              </ListItemButton>
            ) : text === 'My Profile' ? (
              <ListItemButton 
                component={Link} 
                to="/user/profile" 
                onClick={onDrawerToggle}
                sx={{ '&:hover': { bgcolor: 'primary.light' } }}
              >
                 <ListItemIcon sx={{ color: 'white', minWidth: 30 }}> 
                {index === 0 && <DashboardIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 1 && <InboxIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 2 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 3 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 4 && <PersonIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 5 && <NotificationsIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 6 && <AddHomeWorkIcon sx={{ fontSize: '1.1rem' }} />} 
              
              </ListItemIcon>
              <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} /> 
              </ListItemButton>
            ) : text === 'Notifications' ? (
              <ListItemButton 
                component={Link} 
                to="/user/notifications" 
                onClick={onDrawerToggle}
                sx={{ '&:hover': { bgcolor: 'primary.light' } }}
              >
                <ListItemIcon sx={{ color: 'white', minWidth: 30, position: 'relative' }}>
                  {notifLoading ? (
                    <CircularProgress size={18} color="inherit" sx={{ ml: 1 }} />
                  ) : (
                    <Badge
                      color="error"
                      variant="dot"
                      overlap="circular"
                      invisible={!notifUnread}
                      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                {index === 5 && <NotificationsIcon sx={{ fontSize: '1.1rem' }} />} 
                    </Badge>
                  )}
              </ListItemIcon>
              <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} /> 
              </ListItemButton>
            ) : text === 'Post a Property for Sale' ? (
              <ListItemButton 
                component={Link} 
                to="/user/post-property" 
                onClick={onDrawerToggle}
                sx={{ '&:hover': { bgcolor: 'primary.light' } }}
              >
                 <ListItemIcon sx={{ color: 'white', minWidth: 30 }}> 
                {index === 0 && <DashboardIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 1 && <InboxIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 2 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 3 && <HomeIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 4 && <PersonIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 5 && <NotificationsIcon sx={{ fontSize: '1.1rem' }} />} 
                {index === 6 && <AddHomeWorkIcon sx={{ fontSize: '1.1rem' }} />} 
          
              </ListItemIcon>
              <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} /> 
              </ListItemButton>
            ) : text === 'My Buy Box' ? (
  <ListItemButton
    component={Link}
    to="/user/buy-box"   // <-- route to your Buy Box page
    onClick={onDrawerToggle}
    sx={{ '&:hover': { bgcolor: 'primary.light' } }}
  >
    <ListItemIcon sx={{ color: 'white', minWidth: 30 }}>
      <ShoppingCartIcon sx={{ fontSize: '1.1rem' }} />
    </ListItemIcon>
    <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} />
  </ListItemButton>
) : text === 'My Buyers' ? (
  <ListItemButton
    component={Link}
    to="/user/my-buyers"
    onClick={onDrawerToggle}
    sx={{ '&:hover': { bgcolor: 'primary.light' } }}
  >
    <ListItemIcon sx={{ color: 'white', minWidth: 30 }}>
      <GroupsIcon sx={{ fontSize: '1.1rem' }} />
    </ListItemIcon>
    <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} />
  </ListItemButton>
) : text === 'Subscription' ? (
  <ListItemButton
    component={Link}
    to="/user/subscription"
    onClick={onDrawerToggle}
    sx={{ '&:hover': { bgcolor: 'primary.light' } }}
  >
    <ListItemIcon sx={{ color: 'white', minWidth: 30 }}>
      <WorkspacePremiumIcon sx={{ fontSize: '1.1rem' }} />
    </ListItemIcon>
    <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13 }} />
  </ListItemButton>
) : null}

          </ListItem>
        ))}
      </List>
      
      </Box>
      {/* Logout button at the bottom */}
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, width: '100%', p: 2, bgcolor: 'primary.dark' }}>
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout} sx={{ '&:hover': { bgcolor: 'primary.light' } }}>
            <ListItemIcon sx={{ color: 'white', minWidth: 30 }}>
              <LogoutIcon sx={{ fontSize: '1.1rem' }} />
            </ListItemIcon>
            <ListItemText primary="Log Out" primaryTypographyProps={{ fontSize: 13 }} />
          </ListItemButton>
        </ListItem>
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: 'none', sm: 'block' },
        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
      }}
      open
    >
      {drawerContent}
    </Drawer>
  );
};

export default SellerSidebar; 