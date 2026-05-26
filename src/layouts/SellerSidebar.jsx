import React, { useEffect } from 'react';
import {
  Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Drawer, useTheme, useMediaQuery, Badge,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InboxIcon from '@mui/icons-material/Inbox';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import NotificationsIcon from '@mui/icons-material/Notifications';
import AddHomeWorkIcon from '@mui/icons-material/AddHomeWork';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import GroupsIcon from '@mui/icons-material/Groups';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LogoutIcon from '@mui/icons-material/Logout';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import apiService from '../api/api_service';
import { useQuery, useQueryClient } from '@tanstack/react-query';

const drawerWidth = 240;
const GOLD = '#C49A00';
const GOLD_LIGHT = '#EFD58A';

const SellerSidebar = ({ mobileOpen, onDrawerToggle }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user, logout } = useApp();
  const queryClient = useQueryClient();

  const { data: chatsData } = useQuery({
    queryKey: ['nav-chats-unread'],
    queryFn: () => apiService.getChats(),
    staleTime: 30_000,
    refetchInterval: 30_000,
    retry: false,
  });

  const { data: statsData } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => apiService.getPropertyStats(),
    staleTime: 60_000,
    refetchInterval: 60_000,
    retry: false,
  });

  const { data: notifData } = useQuery({
    queryKey: ['sidebar-notifications'],
    queryFn: () => apiService.getNotifications({ page: 1, limit: 20 }),
    staleTime: 30_000,
    refetchInterval: 30_000,
    retry: false,
  });

  useEffect(() => {
    const handler = () => {
      queryClient.invalidateQueries({ queryKey: ['sidebar-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['nav-chats-unread'] });
    };
    window.addEventListener('refreshNotifications', handler);
    return () => window.removeEventListener('refreshNotifications', handler);
  }, [queryClient]);

  const inboxUnread = (chatsData?.data || []).reduce(
    (sum, c) => sum + (c?.unreadCount || 0), 0,
  );
  const stats = statsData?.data || {};
  const activeDeals = stats.totalProperties || 0;
  const recentActivity = stats.dailyViews?.totalViews || 0;
  const notifUnread = (notifData?.data || []).some(n => !n.isRead);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { key: 'dashboard',    text: 'Dashboard',              icon: <DashboardIcon />,        path: '/user' },
    { key: 'inbox',        text: 'Inbox',                  icon: <InboxIcon />,            path: '/user/inbox' },
    { key: 'properties',   text: 'My Properties',          icon: <HomeIcon />,             path: '/user/properties' },
    { key: 'activity',     text: 'Buyer Activity',         icon: <TrendingUpIcon />,       path: '/user/buyer-activity' },
    { key: 'watchlist',    text: 'My Watchlist',           icon: <FavoriteBorderIcon />,   path: '/user/watchlist' },
    { key: 'profile',      text: 'My Profile',             icon: <PersonIcon />,           path: '/user/profile' },
    { key: 'notifications',text: 'Notifications',          icon: <NotificationsIcon />,    path: '/user/notifications' },
    { key: 'post',         text: 'Post a Property for Sale', icon: <AddHomeWorkIcon />,    path: '/user/post-property' },
    { key: 'buybox',       text: 'My Buy Box',             icon: <ShoppingCartIcon />,     path: '/user/buy-box' },
    { key: 'buyers',       text: 'My Buyers',              icon: <GroupsIcon />,           path: '/user/my-buyers' },
    { key: 'subscription', text: 'Subscription',           icon: <WorkspacePremiumIcon />, path: '/user/subscription' },
  ];

  const renderIndicator = (item) => {
    if (item.key === 'inbox' && inboxUnread > 0) {
      return (
        <Box sx={{
          bgcolor: GOLD, color: '#fff', fontSize: '0.6rem', fontWeight: 700,
          borderRadius: 3, px: 0.7, py: 0.15, lineHeight: 1.5, minWidth: 18,
          textAlign: 'center',
        }}>
          {inboxUnread > 99 ? '99+' : inboxUnread}
        </Box>
      );
    }
    if (item.key === 'properties' && activeDeals > 0) {
      return (
        <Typography sx={{ fontSize: '0.6rem', color: GOLD_LIGHT, fontWeight: 600, opacity: 0.6, whiteSpace: 'nowrap' }}>
          {activeDeals} active
        </Typography>
      );
    }
    if (item.key === 'activity' && recentActivity > 0) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{
            width: 6, height: 6, borderRadius: '50%', bgcolor: '#4CAF50',
            boxShadow: '0 0 6px rgba(76,175,80,0.6)',
          }} />
          <Typography sx={{ fontSize: '0.6rem', color: '#4CAF50', fontWeight: 600 }}>
            {recentActivity}
          </Typography>
        </Box>
      );
    }
    if (item.key === 'notifications' && notifUnread) {
      return (
        <Box sx={{
          width: 8, height: 8, borderRadius: '50%', bgcolor: '#f44336',
          boxShadow: '0 0 4px rgba(244,67,54,0.5)',
        }} />
      );
    }
    return null;
  };

  const drawerContent = (
    <Box
      component="nav"
      sx={{
        width: { sm: drawerWidth },
        flexShrink: { sm: 0 },
        minHeight: '100vh',
        bgcolor: 'primary.dark',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'relative',
      }}
    >
      <Box sx={{ textAlign: 'center', py: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', mb: 0.5, p: 2 }}>
          {user?.imgUrl || user?.avatar ? (
            <Box
              component="img"
              src={user.imgUrl || user.avatar}
              alt={user?.name || 'User'}
              referrerPolicy="no-referrer"
              sx={{
                width: 55, height: 55, objectFit: 'cover', borderRadius: '50%',
                mb: 1, border: '2px solid rgba(239, 213, 138, 0.35)',
              }}
            />
          ) : (
            <Box
              sx={{
                width: 55, height: 55, borderRadius: '50%', mb: 1,
                bgcolor: '#7B5A1F', color: GOLD_LIGHT,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '1.4rem',
                border: '2px solid rgba(239, 213, 138, 0.35)',
              }}
            >
              {((user?.name || user?.firstName || 'U').trim()[0] || 'U').toUpperCase()}
            </Box>
          )}
          <Typography variant="subtitle1" color="inherit" fontSize={14}>
            {user?.name || 'User'}
          </Typography>
        </Box>
        <Divider sx={{ my: 0.5, bgcolor: 'rgba(255,255,255,0.1)' }} />
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', pb: 8 }}>
        <List>
          {menuItems.map((item) => (
            <ListItem key={item.key} disablePadding>
              <ListItemButton
                component={Link}
                to={item.path}
                onClick={onDrawerToggle}
                sx={{ '&:hover': { bgcolor: 'primary.light' } }}
              >
                <ListItemIcon sx={{ color: 'white', minWidth: 30 }}>
                  {React.cloneElement(item.icon, { sx: { fontSize: '1.1rem' } })}
                </ListItemIcon>
                <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: 13 }} />
                {renderIndicator(item)}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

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
