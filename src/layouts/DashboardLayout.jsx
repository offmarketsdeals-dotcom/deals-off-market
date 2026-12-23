import React from 'react';
import { Box, Typography, IconButton, Badge, Button, useMediaQuery, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider } from '@mui/material';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import AddIcon from '@mui/icons-material/Add';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SearchIcon from '@mui/icons-material/Search';
import InboxIcon from '@mui/icons-material/Inbox';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AddHomeWorkIcon from '@mui/icons-material/AddHomeWork';
import HomeIcon from '@mui/icons-material/Home';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import GroupsIcon from '@mui/icons-material/Groups';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonIcon from '@mui/icons-material/Person';
import { useApp } from '../context/AppContext';
import ApiService from '../api/api_service';
import useViewMode from '../hooks/useViewMode';
import { ViewToggle, useIsSeller } from './TopNavLayout';
import { D, goldBtnSx } from '../theme/design';

const initial = (n = '') => (n.trim()[0] || 'U').toUpperCase();
const FOOT = [['Help Center', '/contact'], ['Privacy Policy', '/privacy-policy'], ['Terms of Service', '/terms-of-use'], ['Contact Support', '/contact']];

const DashboardLayout = () => {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const isSeller = useIsSeller();
  const [mode, setMode] = useViewMode(isSeller ? 'seller' : 'buyer');
  const mobile = useMediaQuery('(max-width:900px)');
  const [open, setOpen] = React.useState(false);

  const { data: chats } = useQuery({ queryKey: ['nav-chats-unread'], queryFn: () => ApiService.getChats(), staleTime: 5000, refetchInterval: 10000, retry: false });
  const unread = chats?.meta?.unread ?? (chats?.data || []).reduce((s, c) => s + (c?.unreadCount || 0), 0);
  const { data: stats } = useQuery({ queryKey: ['property-stats'], queryFn: () => ApiService.getPropertyStats(), staleTime: 60000, retry: false });
  const { data: notif } = useQuery({ queryKey: ['sidebar-notifications'], queryFn: () => ApiService.getNotifications({ page: 1, limit: 20 }), staleTime: 30000, refetchInterval: 30000, retry: false });
  const hasUnreadNotif = (notif?.data || []).some((n) => !n.isRead);
  const props = stats?.data?.totalProperties || 0;
  const recentViews = stats?.data?.dailyViews?.totalViews || 0;
  const { pathname } = useLocation();

  // The client's original sidebar (look, order and labels), restored on request.
  const gold = '#C49A00';
  const goldLight = '#EFD58A';
  const nav = [
    { t: 'Dashboard', to: '/user', i: DashboardIcon },
    { t: 'Browse Deals', to: '/search', i: SearchIcon },
    { t: 'Inbox', to: '/user/inbox', i: InboxIcon, key: 'inbox' },
    { t: 'My Buy Box', to: '/user/buy-box', i: ShoppingCartIcon },
    { t: 'My Watchlist', to: '/user/watchlist', i: FavoriteBorderIcon },
    { t: 'Post a Property for Sale', to: '/user/post-property', i: AddHomeWorkIcon },
    { t: 'My Properties', to: '/user/properties', i: HomeIcon, key: 'properties', sellerOnly: true },
    { t: 'Buyer Activity', to: '/user/buyer-activity', i: TrendingUpIcon, key: 'activity' },
    { t: 'My Buyers', to: '/user/my-buyers', i: GroupsIcon, sellerOnly: true },
    { t: 'Subscription', to: '/user/subscription', i: WorkspacePremiumIcon },
    { t: 'Notifications', to: '/user/notifications', i: NotificationsIcon, key: 'notifications' },
    { t: 'My Profile', to: '/user/profile', i: PersonIcon },
  ].filter((n) => isSeller || !n.sellerOnly);

  const indicator = (key) => {
    if (key === 'inbox' && unread > 0) return <Box sx={{ bgcolor: gold, color: '#fff', fontSize: '0.6rem', fontWeight: 700, borderRadius: 3, px: 0.7, py: 0.15, lineHeight: 1.5, minWidth: 18, textAlign: 'center' }}>{unread > 99 ? '99+' : unread}</Box>;
    if (key === 'properties' && props > 0) return <Typography sx={{ fontSize: '0.6rem', color: goldLight, fontWeight: 600, opacity: 0.6, whiteSpace: 'nowrap' }}>{props} active</Typography>;
    if (key === 'activity' && recentViews > 0) return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#4CAF50', boxShadow: '0 0 6px rgba(76,175,80,0.6)' }} />
        <Typography sx={{ fontSize: '0.6rem', color: '#4CAF50', fontWeight: 600 }}>{recentViews}</Typography>
      </Box>
    );
    if (key === 'notifications' && hasUnreadNotif) return <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f44336', boxShadow: '0 0 4px rgba(244,67,54,0.5)' }} />;
    return null;
  };

  const item = (Icon, label) => (
    <>
      <ListItemIcon sx={{ color: 'white', minWidth: 30 }}><Icon sx={{ fontSize: '1.1rem' }} /></ListItemIcon>
      <ListItemText primary={label} primaryTypographyProps={{ fontSize: 13 }} />
    </>
  );

  const avatarSx = { width: 55, height: 55, borderRadius: '50%', mb: 1, border: '2px solid rgba(239, 213, 138, 0.35)' };
  const side = (
    <Box component="nav" sx={{ width: 240, height: '100%', bgcolor: 'primary.dark', color: 'white', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ py: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', mb: 0.5, p: 2 }}>
          {user?.imgUrl || user?.avatar ? (
            <Box component="img" src={user.imgUrl || user.avatar} alt={user?.name || 'User'} referrerPolicy="no-referrer" sx={{ ...avatarSx, objectFit: 'cover' }} />
          ) : (
            <Box sx={{ ...avatarSx, bgcolor: '#7B5A1F', color: goldLight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.4rem' }}>{initial(user?.name)}</Box>
          )}
          <Typography variant="subtitle1" color="inherit" fontSize={14}>{user?.name || 'User'}</Typography>
        </Box>
        <Divider sx={{ my: 0.5, bgcolor: 'rgba(255,255,255,0.1)' }} />
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <List>
          {nav.map((n) => (
            <ListItem key={n.to} disablePadding>
              <ListItemButton component={Link} to={n.to} aria-current={pathname === n.to ? 'page' : undefined} onClick={() => setOpen(false)} sx={{ '&:hover': { bgcolor: 'primary.light' } }}>
                {item(n.i, n.t)}
                {indicator(n.key)}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
      <Box sx={{ p: 2 }}>
        <ListItem disablePadding>
          <ListItemButton onClick={() => { logout(); navigate('/login'); }} sx={{ '&:hover': { bgcolor: 'primary.light' } }}>
            {item(LogoutIcon, 'Log Out')}
          </ListItemButton>
        </ListItem>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: D.bg, color: D.ink }}>
      {mobile ? <Drawer open={open} onClose={() => setOpen(false)}>{side}</Drawer> : <Box sx={{ position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>{side}</Box>}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ height: 76, bgcolor: '#fff', borderBottom: `1px solid ${D.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: { xs: 1.5, md: 4 }, gap: 1 }}>
          <Box sx={{ width: { md: 220 } }}>{mobile && <IconButton onClick={() => setOpen(true)}><MenuIcon /></IconButton>}</Box>
          <ViewToggle mode={mode} onChange={setMode} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, md: 2 }, width: { md: 'auto' }, justifyContent: 'flex-end' }}>
            {mode === 'seller' && !mobile && <Button startIcon={<AddIcon />} onClick={() => navigate('/user/post-property')} sx={goldBtnSx}>Post a Deal</Button>}
            <IconButton onClick={() => navigate('/user/notifications')}><Badge variant="dot" invisible={!hasUnreadNotif} color="warning"><NotificationsNoneIcon /></Badge></IconButton>
            {!mobile && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: D.goldSoft, color: D.goldDark, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '0.8rem' }}>{initial(user?.name)}</Box>
                <Box><Typography sx={{ fontSize: '0.85rem', fontWeight: 600, lineHeight: 1.15 }}>{user?.name} <span style={{ fontWeight: 400, color: D.muted }}>({mode === 'seller' ? 'Seller' : 'Buyer'})</span></Typography></Box>
              </Box>
            )}
            <IconButton onClick={() => { logout(); navigate('/login'); }}><LogoutIcon fontSize="small" /></IconButton>
          </Box>
        </Box>
        <Box component="main" sx={{ flex: 1, px: { xs: 2, md: 3 }, py: 3 }}><Outlet context={{ mode }} /></Box>
        <Box sx={{ borderTop: `1px solid ${D.line}`, px: { xs: 2, md: 3 }, py: 2, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1, fontSize: '0.75rem', color: D.muted }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>{FOOT.map(([f, to]) => <Link key={f} to={to} style={{ color: 'inherit', textDecoration: 'none' }}>{f}</Link>)}</Box>
          <Box>© {new Date().getFullYear()} DealsOffMarket. All rights reserved.</Box>
        </Box>
      </Box>
    </Box>
  );
};
export default DashboardLayout;
