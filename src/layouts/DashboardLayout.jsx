import React from 'react';
import { Box, Typography, IconButton, Badge, Button, Avatar, useMediaQuery, Drawer } from '@mui/material';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import AddIcon from '@mui/icons-material/Add';
import HomeIcon from '@mui/icons-material/Home';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SearchIcon from '@mui/icons-material/Search';
import InboxIcon from '@mui/icons-material/Inbox';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PersonIcon from '@mui/icons-material/Person';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import GroupsIcon from '@mui/icons-material/Groups';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import CampaignIcon from '@mui/icons-material/CampaignOutlined';
import { useApp } from '../context/AppContext';
import ApiService from '../api/api_service';
import useViewMode from '../hooks/useViewMode';
import { ViewToggle, useIsSeller } from './TopNavLayout';
import { D, goldBtnSx } from '../theme/design';

// Pages that only the Seller View menu lists.
const SELLER_ONLY = /^\/user\/(properties|my-buyers|campaigns|subscription)(\/|$)/;
// The Buy Box belongs to buying, so only the Buyer View menu lists it.
const BUYER_ONLY = /^\/user\/buy-box(\/|$)/;
const initial = (n = '') => (n.trim()[0] || 'U').toUpperCase();
const FOOT = [['Help Center', '/contact'], ['Privacy Policy', '/privacy-policy'], ['Terms of Service', '/terms-of-use'], ['Contact Support', '/contact']];

const DashboardLayout = () => {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const isSeller = useIsSeller();
  const [mode, setMode] = useViewMode(isSeller || user?.signupRole === 'seller' ? 'seller' : 'buyer');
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
    { t: 'Dashboard', to: '/user', i: DashboardIcon, end: true },
    { t: 'Browse Deals', to: '/search', i: SearchIcon },
    { t: 'Inbox', to: '/user/inbox', i: InboxIcon, badge: unread || null },
    { t: 'My Buy Box', to: '/user/buy-box', i: ShoppingCartIcon, tag: user?.buyBoxCompleted ? null : 'Setup required' },
    { t: 'My Watchlist', to: '/user/watchlist', i: FavoriteBorderIcon },
    { t: 'Activity Hub', to: '/user/buyer-activity', i: TrendingUpIcon },
    { t: 'Notifications', to: '/user/notifications', i: NotificationsNoneIcon, dot: hasUnreadNotif },
    { t: 'My Profile', to: '/user/profile', i: PersonIcon },
  ];
  const sellerNav = [
    { t: 'Dashboard', to: '/user', i: DashboardIcon, end: true },
    { t: 'My Properties', to: '/user/properties', i: HomeIcon, badge: props || null },
    { t: 'Browse Deals', to: '/search', i: SearchIcon },
    { t: 'Offers Received', to: '/user/buyer-activity?type=offer&range=all', i: LocalOfferIcon, badge: sd.summary?.offersAwaiting || null, key: 'offers' },
    { t: 'Live Inquiries', to: '/user/buyer-activity?type=message&range=all', i: ChatBubbleIcon, badge: sd.summary?.newInquiries || null, key: 'live' },
    { t: 'Inbox', to: '/user/inbox', i: InboxIcon, badge: unread || null },
    { t: 'Activity Hub', to: '/user/buyer-activity', i: TrendingUpIcon },
    { t: 'My Buyers', to: '/user/my-buyers', i: GroupsIcon },
    { t: 'Campaigns', to: '/user/campaigns', i: CampaignIcon },
    { t: 'My Watchlist', to: '/user/watchlist', i: FavoriteBorderIcon },
    { t: 'Subscription', to: '/user/subscription', i: WorkspacePremiumIcon },
    { t: 'Notifications', to: '/user/notifications', i: NotificationsNoneIcon, dot: hasUnreadNotif },
    { t: 'My Profile', to: '/user/profile', i: PersonIcon },
  ];
  const nav = mode === 'seller' ? sellerNav : buyerNav;
  const { pathname, search } = useLocation();

  // Exactly one menu item is selected, worked out from the URL alone. A filtered
  // view (Offers Received, Live Inquiries) wins over the plain page it filters.
  const path = pathname.replace(/\/+$/, '');
  const type = new URLSearchParams(search).get('type');
  const current = nav.find((n) => {
    const [to, query] = n.to.split('?');
    return query && path === to && new URLSearchParams(query).get('type') === type;
  }) || nav.find((n) => !n.to.includes('?') && (path === n.to || (!n.end && path.startsWith(`${n.to}/`))));

  // Each view remembers the last menu page you had open in it (per account, in this browser).
  const lastPageKey = (view) => `dom_last_page_${user?._id}_${view}`;
  const rememberPage = (view, to) => {
    try { window.localStorage.setItem(lastPageKey(view), to); } catch { /* ignore */ }
  };
  React.useEffect(() => {
    if (current) rememberPage(mode, current.to);
  }, [pathname, search, current?.to]); // eslint-disable-line react-hooks/exhaustive-deps

  // Opening a seller-only page (link, Back, refresh) shows the Seller View menu.
  // Keyed on the path only, so the toggle wins.
  React.useEffect(() => {
    if (SELLER_ONLY.test(pathname) && mode !== 'seller') setMode('seller');
    if (BUYER_ONLY.test(pathname) && mode !== 'buyer') setMode('buyer');
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Switching views: a page both menus have (Dashboard, Inbox...) stays open.
  // Otherwise go to where you last were in the other view, or its dashboard.
  const changeMode = (next) => {
    if (next === mode) return;
    const target = next === 'seller' ? sellerNav : buyerNav;
    let last = null;
    try { last = window.localStorage.getItem(lastPageKey(next)); } catch { /* ignore */ }
    setMode(next);
    if (current && target.some((n) => n.to === current.to)) {
      rememberPage(next, current.to);
      return;
    }
    navigate(target.some((n) => n.to === last) ? last : '/user');
  };

  // The client's original blue-grey sidebar, gold gradient on the selected item, a dimmed gold on hover.
  const sideBg = '#2F4050';
  const sideGold = 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';
  const sideInk = '#fff';
  const sideLine = 'rgba(255,255,255,0.1)';
  const side = (
    <Box sx={{ width: 236, height: '100%', bgcolor: sideBg, color: sideInk, borderRight: `1px solid ${sideLine}`, display: 'flex', flexDirection: 'column' }}>
      <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
        <Box sx={{ p: 2, pt: 2.5, borderBottom: `1px solid ${sideLine}` }}>
          <Avatar src={user?.imgUrl || undefined} imgProps={{ referrerPolicy: 'no-referrer' }} sx={{ width: 55, height: 55, mb: 1, background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', color: '#161616', fontWeight: 700, fontSize: '1.4rem', border: '2px solid rgba(239,213,138,0.35)' }}>{initial(user?.name)}</Avatar>
          <Typography sx={{ fontSize: '0.88rem' }}>{user?.name || 'User'}</Typography>
        </Box>
      </Link>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', pt: 1.5 }}>
        {nav.map((n) => {
          const active = n === current;
          return (
            <Link key={n.key || n.t} to={n.to} aria-current={active ? 'page' : undefined} style={{ textDecoration: 'none' }} onClick={() => setOpen(false)}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1.5, py: 1.15, fontSize: '0.85rem', whiteSpace: 'nowrap', color: active ? '#1B1408' : sideInk, fontWeight: active ? 700 : 400, background: active ? sideGold : 'transparent', borderRadius: '8px', mx: 1, transition: 'background-color 0.18s ease, color 0.18s ease', '&:hover': active ? {} : { bgcolor: 'rgba(217,182,94,0.42)' } }}>
                <n.i sx={{ fontSize: 19 }} />
                <Box sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.t}</Box>
                {n.tag && <Box sx={{ fontSize: '0.55rem', px: 0.6, py: 0.1, bgcolor: D.amber, color: D.amberInk, borderRadius: '4px', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>{n.tag}</Box>}
                {n.badge ? <Box sx={{ minWidth: 20, height: 20, px: 0.6, borderRadius: '10px', display: 'grid', placeItems: 'center', fontSize: '0.68rem', bgcolor: D.goldSoft, color: D.goldDark, fontWeight: 700, flexShrink: 0 }}>{n.badge}</Box> : null}
                {n.dot ? <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: D.red || '#D9534F', flexShrink: 0 }} /> : null}
              </Box>
            </Link>
          );
        })}
      </Box>
      {mode === 'seller' && (
        <Box sx={{ px: 1.5, py: 1.5 }}>
          <Button fullWidth startIcon={<AddIcon />} onClick={() => navigate('/user/post-property')} sx={{ ...goldBtnSx, py: 1.1 }}>Post a Deal</Button>
        </Box>
      )}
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
          {path === '/user/post-property' ? <Box /> : <ViewToggle mode={mode} onChange={changeMode} hideBuyer={SELLER_ONLY.test(path) || (path === '/user/buyer-activity' && mode === 'seller')} />}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, md: 2 }, width: { md: 'auto' }, justifyContent: 'flex-end' }}>
            {mode === 'seller' && !mobile && <Button startIcon={<AddIcon />} onClick={() => navigate('/user/post-property')} sx={{ ...goldBtnSx, whiteSpace: 'nowrap', flexShrink: 0 }}>Post a Deal</Button>}
            <IconButton onClick={() => navigate('/user/notifications')}><Badge variant="dot" invisible={!hasUnreadNotif} color="warning"><NotificationsNoneIcon /></Badge></IconButton>
            {!mobile && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', color: '#161616', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '0.8rem' }}>{initial(user?.name)}</Box>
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
