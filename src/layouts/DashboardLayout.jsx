import React from 'react';
import { Box, Typography, IconButton, Badge, Button, useMediaQuery, Drawer } from '@mui/material';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import AddIcon from '@mui/icons-material/Add';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import SearchIcon from '@mui/icons-material/Search';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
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
  const { data: sdash } = useQuery({ queryKey: ['dash-seller'], queryFn: () => ApiService.getSellerDashboard(), enabled: mode === 'seller', staleTime: 30000, retry: false });
  const sd = sdash?.data || {};
  const props = stats?.data?.totalProperties || 0;

  const buyerNav = [
    { t: 'Dashboard', to: '/user', i: GridViewOutlinedIcon, end: true },
    { t: 'Browse Deals', to: '/search', i: SearchIcon },
    { t: 'Inbox', to: '/user/inbox', i: MailOutlineIcon, badge: unread || null },
    { t: 'My Buy Box', to: '/user/buy-box', i: Inventory2OutlinedIcon, tag: user?.buyBoxCompleted ? null : 'Setup required' },
    { t: 'My Watchlist', to: '/user/watchlist', i: VisibilityOutlinedIcon },
    { t: 'Saved Deals', to: '/user/watchlist', i: FavoriteBorderIcon, key: 'saved' },
    { t: 'Activity Hub', to: '/user/buyer-activity', i: ShowChartIcon },
    { t: 'Subscription', to: '/user/subscription', i: WorkspacePremiumOutlinedIcon },
    { t: 'Notifications', to: '/user/notifications', i: NotificationsNoneIcon, dot: hasUnreadNotif },
    { t: 'My Profile', to: '/user/profile', i: PersonOutlineIcon },
  ];
  const sellerNav = [
    { t: 'Dashboard', to: '/user', i: GridViewOutlinedIcon, end: true },
    { t: 'My Properties', to: '/user/properties', i: HomeWorkOutlinedIcon, badge: props || null },
    { t: 'Browse Deals', to: '/search', i: SearchIcon },
    { t: 'Offers Received', to: '/user/buyer-activity?type=offer&range=all', i: LocalOfferOutlinedIcon, badge: sd.summary?.offersAwaiting || null, key: 'offers' },
    { t: 'Live Inquiries', to: '/user/buyer-activity?type=message&range=all', i: ChatBubbleOutlineIcon, badge: sd.summary?.newInquiries || null, key: 'live' },
    { t: 'Inbox', to: '/user/inbox', i: MailOutlineIcon, badge: unread || null },
    { t: 'Activity Hub', to: '/user/buyer-activity', i: ShowChartIcon },
    { t: 'My Buyers', to: '/user/my-buyers', i: PeopleAltOutlinedIcon },
    { t: 'My Watchlist', to: '/user/watchlist', i: VisibilityOutlinedIcon },
    { t: 'My Buy Box', to: '/user/buy-box', i: Inventory2OutlinedIcon },
    { t: 'Subscription', to: '/user/subscription', i: WorkspacePremiumOutlinedIcon },
    { t: 'Notifications', to: '/user/notifications', i: NotificationsNoneIcon, dot: hasUnreadNotif },
    { t: 'My Profile', to: '/user/profile', i: PersonOutlineIcon },
  ];
  const nav = mode === 'seller' ? sellerNav : buyerNav;
  const { pathname, search } = useLocation();
  const activityType = pathname === '/user/buyer-activity' ? new URLSearchParams(search).get('type') : null;

  // Property Report uses the dark app shell from the design (gold accent instead of the design's burgundy).
  const dark = /\/properties\/[^/]+\/report$/.test(pathname);
  const sideBg = dark ? '#17171A' : '#fff';
  const sideInk = dark ? '#E9E5DA' : D.ink;
  const sideLine = dark ? '#2B2B30' : D.line;
  const sideMuted = dark ? '#9A9588' : D.muted;
  const side = (
    <Box sx={{ width: 236, height: '100%', bgcolor: sideBg, color: sideInk, borderRight: `1px solid ${sideLine}`, display: 'flex', flexDirection: 'column' }}>
      <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, height: 76 }}>
          <HomeWorkOutlinedIcon sx={{ color: D.gold }} />
          <Typography noWrap sx={{ fontWeight: 800, fontSize: '0.98rem' }}>OffMarket Deals</Typography>
        </Box>
      </Link>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 2.5, py: 1.75, borderBottom: `1px solid ${sideLine}` }}>
        <Box sx={{ width: 34, height: 34, borderRadius: '50%', bgcolor: D.goldSoft, color: D.goldDark, display: 'grid', placeItems: 'center', fontWeight: 700 }}>{initial(user?.name)}</Box>
        <Box><Typography sx={{ fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.2 }}>{user?.name}</Typography><Typography sx={{ fontSize: '0.72rem', color: sideMuted }}>{mode === 'seller' ? 'Seller' : 'Buyer'}</Typography></Box>
      </Box>
      {mode === 'seller' && (
        <Box sx={{ px: 1.5, pt: 2 }}>
          <Button fullWidth startIcon={<AddIcon />} onClick={() => navigate('/user/post-property')} sx={{ ...goldBtnSx, py: 1.1 }}>Post a Deal</Button>
        </Box>
      )}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', pt: 1.5 }}>
        {nav.map((n) => (
          <NavLink key={n.key || n.t} to={n.to} end={n.end} style={{ textDecoration: 'none' }} onClick={() => setOpen(false)}>
            {({ isActive }) => {
              // Offers Received / Live Inquiries are filtered views of the Activity Hub.
              const type = n.to.split('?')[1] && new URLSearchParams(n.to.split('?')[1]).get('type');
              const active = type ? activityType === type
                : isActive && n.key !== 'saved' && !(n.to === '/user/buyer-activity' && mode === 'seller' && ['offer', 'message'].includes(activityType));
              return (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 1.15, fontSize: '0.85rem', whiteSpace: 'nowrap', color: active ? '#1B1408' : sideInk, fontWeight: active ? 700 : 500, background: active ? 'linear-gradient(135deg, #B88B38 0%, #F1D98F 50%, #B88B38 100%)' : 'transparent', borderRadius: '8px', mx: 1 }}>
                  <n.i sx={{ fontSize: 19 }} />
                  <Box sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.t}</Box>
                  {n.tag && <Box sx={{ fontSize: '0.55rem', px: 0.6, py: 0.1, bgcolor: D.amber, color: D.amberInk, borderRadius: '4px', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>{n.tag}</Box>}
                  {n.badge ? <Box sx={{ minWidth: 20, height: 20, px: 0.6, borderRadius: '10px', display: 'grid', placeItems: 'center', fontSize: '0.68rem', bgcolor: D.goldSoft, color: D.goldDark, fontWeight: 700, flexShrink: 0 }}>{n.badge}</Box> : null}
                  {n.dot ? <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: D.red || '#D9534F', flexShrink: 0 }} /> : null}
                </Box>
              );
            }}
          </NavLink>
        ))}
      </Box>
      <Box onClick={() => { logout(); navigate('/login'); }} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 2.5, py: 2, borderTop: `1px solid ${sideLine}`, cursor: 'pointer', fontSize: '0.88rem' }}>
        <LogoutIcon sx={{ fontSize: 19 }} /> Log Out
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
