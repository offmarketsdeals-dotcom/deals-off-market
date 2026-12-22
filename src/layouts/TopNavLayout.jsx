import React from 'react';
import { Box, Typography, IconButton, Badge, useMediaQuery, Menu, MenuItem } from '@mui/material';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import { useApp } from '../context/AppContext';
import ApiService from '../api/api_service';
import useViewMode from '../hooks/useViewMode';
import { D } from '../theme/design';

export const ViewToggle = ({ mode, onChange }) => (
  <Box sx={{ display: 'inline-flex', p: '3px', bgcolor: '#F1EDE4', borderRadius: '9px' }}>
    {[['buyer', 'Buyer View'], ['seller', 'Seller View']].map(([k, label]) => (
      <Box
        key={k}
        role="button"
        onClick={() => onChange(k)}
        sx={{
          px: 1.75, py: 0.6, fontSize: '0.85rem', cursor: 'pointer', borderRadius: '7px', userSelect: 'none', whiteSpace: 'nowrap',
          fontWeight: mode === k ? 700 : 500,
          color: mode === k ? D.goldDark : D.muted,
          bgcolor: mode === k ? '#fff' : 'transparent',
          boxShadow: mode === k ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
        }}
      >
        {label}
      </Box>
    ))}
  </Box>
);

export const useIsSeller = () => {
  const { data } = useQuery({
    queryKey: ['property-stats'],
    queryFn: () => ApiService.getPropertyStats(),
    staleTime: 60_000,
    retry: false,
    enabled: !!localStorage.getItem('token'),
  });
  return (data?.data?.totalProperties || 0) > 0;
};

const FOOT = ['Help Center', 'Privacy Policy', 'Terms of Service', 'Contact Support'];
const FOOT_TO = { 'Help Center': '/contact', 'Privacy Policy': '/privacy-policy', 'Terms of Service': '/terms-of-use', 'Contact Support': '/contact' };

const TopNavLayout = ({ children }) => {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const isSeller = useIsSeller();
  const [mode, setMode] = useViewMode(isSeller ? 'seller' : 'buyer');
  const isMobile = useMediaQuery('(max-width:1400px)');
  const [anchor, setAnchor] = React.useState(null);

  const { data: notif } = useQuery({
    queryKey: ['sidebar-notifications'],
    queryFn: () => ApiService.getNotifications({ page: 1, limit: 20 }),
    staleTime: 30_000, refetchInterval: 30_000, retry: false,
  });
  const unread = (notif?.data || []).some((n) => !n.isRead);

  // Nav per design: buyer and seller each get the items from their images.
  const links = mode === 'seller'
    ? [
        { text: 'Dashboard', to: '/user', end: true },
        { text: 'Browse Deals', to: '/search' },
        { text: 'Inbox', to: '/user/inbox' },
        { text: 'My Properties', to: '/user/properties' },
        { text: 'Activity Hub', to: '/user/buyer-activity' },
        { text: 'My Buyers', to: '/user/my-buyers' },
        { text: 'My Profile', to: '/user/profile' },
      ]
    : [
        { text: 'Dashboard', to: '/user', end: true },
        { text: 'Browse Deals', to: '/search' },
        { text: 'Inbox', to: '/user/inbox' },
        { text: 'My Watchlist', to: '/user/watchlist' },
        { text: 'Activity Hub', to: '/user/buyer-activity' },
        { text: 'My Profile', to: '/user/profile' },
      ];

  const onToggle = (m) => {
    setMode(m);
    if (location.pathname === '/user') return;
    if (!/\/user\/(profile|buyer-activity)$/.test(location.pathname)) navigate('/user');
  };

  const NavItems = ({ column }) => links.map((l) => (
    <NavLink key={l.to} to={l.to} end={l.end} style={{ textDecoration: 'none' }} onClick={() => setAnchor(null)}>
      {({ isActive }) => (
        <Box sx={{
          position: 'relative', px: column ? 2 : 0, py: column ? 1 : 0, fontSize: '0.86rem', whiteSpace: 'nowrap',
          fontWeight: isActive ? 700 : 500, color: isActive ? D.goldDark : D.ink,
          '&::after': !column && isActive ? { content: '""', position: 'absolute', left: 0, right: 0, bottom: -23, height: 2, bgcolor: D.gold } : {},
        }}>{l.text}</Box>
      )}
    </NavLink>
  ));

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: D.bg, display: 'flex', flexDirection: 'column', color: D.ink }}>
      <Box sx={{ bgcolor: '#fff', borderBottom: `1px solid ${D.line}` }}>
        <Box sx={{ maxWidth: 1600, mx: 'auto', px: { xs: 2, md: 3 }, height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 3.5 }, minWidth: 0 }}>
            {isMobile && (
              <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="menu"><MenuIcon /></IconButton>
            )}
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <HomeWorkOutlinedIcon sx={{ color: D.gold, fontSize: 30 }} />
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.1, color: D.ink }}>DealsOffMarket</Typography>
                  <Typography sx={{ fontSize: '0.6rem', letterSpacing: '0.08em', color: D.muted, lineHeight: 1.2 }}>INVESTOR MARKETPLACE</Typography>
                </Box>
              </Box>
            </Link>
            {!isMobile && <Box sx={{ display: 'flex', gap: { md: 1.25, lg: 1.25, xl: 2.5 }, flexShrink: 0 }}><NavItems /></Box>}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 1.5 }, flexShrink: 0 }}>
            <ViewToggle mode={mode} onChange={onToggle} />
            {!isMobile && <Box onClick={() => navigate('/user/post-property')} role="button" sx={{ px: 1.75, py: 0.7, bgcolor: D.gold, color: '#fff', borderRadius: '8px', fontWeight: 700, fontSize: '0.84rem', cursor: 'pointer', whiteSpace: 'nowrap', '&:hover': { bgcolor: D.goldDark } }}>+ Post a Deal</Box>}
            <IconButton onClick={() => navigate('/user/notifications')} aria-label="notifications">
              <Badge variant="dot" invisible={!unread} color="warning"><NotificationsNoneIcon /></Badge>
            </IconButton>
            {!isMobile && (
              <Typography noWrap sx={{ fontSize: '0.82rem', fontWeight: 600, maxWidth: { md: 96, xl: 130 } }}>{user?.name} <Box component="span" sx={{ fontWeight: 400, color: D.muted, display: { xs: 'none', xl: 'inline' } }}>({mode === 'seller' ? 'Seller' : 'Buyer'})</Box></Typography>
            )}
            <IconButton onClick={() => { logout(); navigate('/login'); }} aria-label="log out"><LogoutIcon fontSize="small" /></IconButton>
          </Box>
        </Box>
      </Box>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {links.map((l) => (
          <MenuItem key={l.to} onClick={() => { setAnchor(null); navigate(l.to); }}>{l.text}</MenuItem>
        ))}
      </Menu>

      <Box component="main" sx={{ flex: 1, width: '100%', maxWidth: 1344, mx: 'auto', px: { xs: 2, md: 4 }, py: 3 }}>
        {children ?? <Outlet />}
      </Box>

      <Box sx={{ borderTop: `1px solid ${D.line}` }}>
        <Box sx={{ maxWidth: 1344, mx: 'auto', px: { xs: 2, md: 4 }, py: 2, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1, fontSize: '0.75rem', color: D.muted }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {FOOT.map((f) => <Link key={f} to={FOOT_TO[f]} style={{ color: 'inherit', textDecoration: 'none' }}>{f}</Link>)}
          </Box>
          <Box>© {new Date().getFullYear()} DealsOffMarket. All rights reserved.</Box>
        </Box>
      </Box>
    </Box>
  );
};

export default TopNavLayout;
