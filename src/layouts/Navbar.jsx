import React, { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Button,
  Box,
  Container,
  IconButton,
  Drawer,
  Stack,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Fade,
} from '@mui/material';
import {
  Menu as MenuIcon,
  X as CloseIcon,
  Search,
  Bell,
  Inbox as InboxIcon,
  Mail,
  LayoutDashboard,
  Heart,
  User,
  LogOut,
  BadgeCheck,
} from 'lucide-react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import offMarketLogo from '../assets/offmarket-logo.png';
import { useApp } from '../context/AppContext';
import ApiService from '../api/api_service';
import { useUnreadSound } from '../utils/messageSound';

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine = `linear-gradient(
  90deg,
  #B68A37 0%,
  #F5DC9A 50%,
  #B68A37 100%
)`;

const NAV_HEIGHT = 88;

const NavLink = ({ to, children, active }) => (
  <Box
    component={RouterLink}
    to={to}
    sx={{
      position: 'relative',
      px: 1.75,
      py: 1.25,
      color: active ? GOLD_DEEP : INK_BODY,
      fontSize: '0.84rem',
      fontWeight: 700,
      letterSpacing: '0.18em',
      textDecoration: 'none',
      transition: 'color 0.2s ease',
      '&:hover': { color: GOLD_DEEP },
      '&::after': active
        ? {
            content: '""',
            position: 'absolute',
            bottom: -4,
            left: '15%',
            right: '15%',
            height: '2px',
            background: goldText,
            borderRadius: '2px',
          }
        : {},
    }}
  >
    {children}
  </Box>
);

const GoldCTA = ({ to, onClick, children, endIcon }) => (
  <Button
    component={to ? RouterLink : 'button'}
    to={to}
    onClick={onClick}
    endIcon={endIcon}
    sx={{
      position: 'relative',
      overflow: 'hidden',
      py: 1.1,
      px: 2.5,
      fontSize: '0.78rem',
      fontWeight: 800,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: '#1B1408',
      background: goldButtonShine,
      borderRadius: '999px',
      border: '1px solid rgba(255, 235, 165, 0.55)',
      boxShadow:
        '0 8px 18px -6px rgba(143, 100, 30, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
      transition: 'all 0.25s ease',
      '&::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: '-50%',
        width: '40%',
        height: '100%',
        background:
          'linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%)',
        transform: 'skewX(-20deg)',
        transition: 'left 0.7s ease',
      },
      '&:hover': {
        background: goldButtonShine,
        transform: 'translateY(-1px)',
        boxShadow:
          '0 12px 22px -6px rgba(143, 100, 30, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        '&::after': { left: '120%' },
      },
    }}
  >
    {children}
  </Button>
);

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const { isAuthenticated, user, logout } = useApp();

  // The compact in-nav Search action is ONLY for the home page — it appears
  // after the user scrolls past the hero (whose own large search bar is no
  // longer in view). Other pages have their own page-level search UI, so we
  // never show this button there.
  const isHomePage = location.pathname === '/';
  useEffect(() => {
    if (!isHomePage) {
      setScrolled(false);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHomePage]);

  // Per client feedback: only the messages/inbox icon shows an unread
  // count badge. Bell + Heart are pure navigation icons; their counts
  // were visually confusing and the heart's number duplicated info
  // already visible inside the watchlist page.
  //
  // Inbox unread = sum unreadCount across all chats. getChats returns
  // each chat with its own unreadCount via $lookup pipeline; total is
  // the user's unread messages across the platform.
  const { data: chatsData } = useQuery({
    queryKey: ['nav-chats-unread'],
    queryFn: () => ApiService.getChats(),
    enabled: isAuthenticated,
    staleTime: 30_000,
    refetchInterval: 10_000,
    // Keep checking in a background tab so the message sound can still ring.
    refetchIntervalInBackground: true,
    retry: false,
  });
  const inboxCount = (chatsData?.data || []).reduce(
    (sum, chat) => sum + (chat?.unreadCount || 0),
    0,
  );
  useUnreadSound(chatsData ? inboxCount : null);
  const inboxLabel = inboxCount > 99 ? '99+' : inboxCount;

  const handleLogout = () => {
    logout();
    navigate('/');
    setAnchorEl(null);
  };

  const isActive = (path) => location.pathname === path;

  // Common: Logo + brand wordmark.
  // Wordmark uses two-tone Sora — "Deals" in dark heading ink, "OffMarket"
  // in deep gold, so the brand reads premium without competing with the
  // mark itself. Hidden on xs to keep mobile lean.
  const Logo = (
    <Box
      component={RouterLink}
      to="/"
      sx={{
        display: 'flex',
        alignItems: 'center',
        textDecoration: 'none',
        flexShrink: 0,
        gap: 1.25,
        '&:hover .brand-mark': { transform: 'scale(1.02)' },
      }}
    >
      <Box
        component="img"
        className="brand-mark"
        src={offMarketLogo}
        alt="Deals Off Market"
        sx={{
          height: 56,
          width: 'auto',
          maxWidth: 160,
          objectFit: 'contain',
          objectPosition: 'left center',
          transition: 'transform 0.2s ease',
        }}
      />
      <Box
        sx={{
          display: { xs: 'none', sm: 'flex' },
          flexDirection: 'column',
          lineHeight: 1,
          pl: 1.25,
          borderLeft: '1px solid rgba(182, 138, 55, 0.28)',
        }}
      >
        <Box
          sx={{
            fontFamily: '"Sora", -apple-system, system-ui, sans-serif',
            fontWeight: 800,
            fontSize: { sm: '1.05rem', md: '1.18rem' },
            letterSpacing: '-0.02em',
            lineHeight: 1.05,
            color: INK_HEADING,
            whiteSpace: 'nowrap',
          }}
        >
          Deals
          <Box
            component="span"
            sx={{
              background: 'linear-gradient(90deg, #B68A37 0%, #7B5A1F 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            OffMarket
          </Box>
        </Box>
        <Box
          sx={{
            fontFamily: '"Sora", -apple-system, system-ui, sans-serif',
            fontSize: '0.6rem',
            fontWeight: 600,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: 'rgba(123, 90, 31, 0.78)',
            mt: 0.4,
            whiteSpace: 'nowrap',
          }}
        >
          Investor Marketplace
        </Box>
      </Box>
    </Box>
  );

  // Center nav links — BUY = browse marketplace (it IS the search/filter page),
  // SELL = list a deal, DASHBOARD = logged-in user's portal. We deliberately
  // skip a separate "SEARCH" link because BUY already lands on the search
  // page; two links to the same destination would just be redundant.
  const guestLinks = [
    { label: 'BUY', path: '/search' },
    { label: 'SELL', path: '/user/post-property' },
  ];
  const loggedInLinks = [
    { label: 'BUY', path: '/search' },
    { label: 'SELL', path: '/user/post-property' },
    { label: 'DASHBOARD', path: '/user' },
  ];
  const links = isAuthenticated ? loggedInLinks : guestLinks;

  // Inbox unread badge — sized up so the number reads clearly against
  // the navbar (per client feedback the prior 18px badge felt cramped).
  const navBadgeSx = {
    '& .MuiBadge-badge': {
      bgcolor: '#DC2626',
      color: '#fff',
      fontWeight: 800,
      fontSize: '0.78rem',
      minWidth: 22,
      height: 22,
      padding: '0 6px',
      border: '2px solid rgba(247, 243, 233, 0.95)',
      boxShadow: '0 2px 6px rgba(220, 38, 38, 0.35)',
    },
  };

  const navIconBtnSx = {
    width: 46,
    height: 46,
    color: INK_HEADING,
    transition: 'all 0.2s ease',
    '&:hover': {
      color: GOLD_DEEP,
      bgcolor: 'rgba(182, 138, 55, 0.08)',
    },
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          top: 0,
          bgcolor: 'rgba(247, 243, 233, 0.92)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          color: INK_HEADING,
          borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          zIndex: 1100,
        }}
      >
        {/* Toolbar bg spans full viewport, but inner content is centered & capped at the same maxWidth as page content */}
        <Container maxWidth="lg" disableGutters>
          <Toolbar
            sx={{
              minHeight: `${NAV_HEIGHT}px !important`,
              px: { xs: 2, md: 3 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              // Anchor for absolute-centered nav links — keeps BUY/SELL/
              // DASHBOARD pinned to the true visual middle of the toolbar
              // even when left logo block and right profile block differ
              // in width. Without this they'd drift toward the lighter side.
              position: 'relative',
            }}
          >
            {/* LEFT — Logo */}
            {Logo}

            {/* CENTER — Desktop nav links (BUY / SELL / DASHBOARD) + scroll-aware Search pill on home page */}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 2.25,
                pointerEvents: 'auto',
              }}
            >
              {links.map((link) => (
                <NavLink key={link.label} to={link.path} active={isActive(link.path)}>
                  {link.label}
                </NavLink>
              ))}

              {/* Home-only: once the user scrolls past the hero (its own
                  search bar is no longer in view), a compact Search pill
                  fades into the navbar so they always have a quick path
                  to the listings page. */}
              <Fade in={scrolled} timeout={250} unmountOnExit>
                <Button
                  onClick={() => navigate('/search')}
                  startIcon={<Search size={15} strokeWidth={2.4} />}
                  sx={{
                    ml: 0.5,
                    py: 0.7,
                    px: 2,
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: GOLD_DEEP,
                    bgcolor: '#fff',
                    border: '1px solid rgba(182, 138, 55, 0.4)',
                    borderRadius: '999px',
                    boxShadow: '0 4px 10px -4px rgba(123, 90, 31, 0.18)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: 'rgba(182, 138, 55, 0.06)',
                      borderColor: GOLD,
                      color: GOLD,
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  Search
                </Button>
              </Fade>
            </Box>

            {/* RIGHT — Guest CTA or Logged-in profile */}
            <Box
              sx={{
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 1.5,
                flexShrink: 0,
              }}
            >
              {!isAuthenticated ? (
                <Fade in timeout={300}>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box
                      component={RouterLink}
                      to="/login"
                      sx={{
                        px: 1,
                        py: 1,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: INK_BODY,
                        textDecoration: 'none',
                        transition: 'color 0.2s ease',
                        '&:hover': { color: GOLD_DEEP },
                      }}
                    >
                      Log In
                    </Box>
                    {/* Primary CTA — "Sign Up" reads as a clear free-account
                        action. Prior copy "Join VIP" confused guests into
                        thinking signup was a paid upgrade. */}
                    <GoldCTA to="/signup">Sign Up</GoldCTA>
                  </Stack>
                </Fade>
              ) : (
                <Fade in timeout={300}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    {/* Post a Deal — primary gold CTA, sits to the left of
                        the icon cluster so the action stands out before
                        notifications/inbox/avatar. */}
                    <Box sx={{ mr: 0.75 }}>
                      <GoldCTA to="/user/post-property">Post a Deal</GoldCTA>
                    </Box>

                    {/* Notifications — bell, pure navigation, no badge */}
                    <IconButton
                      onClick={() => navigate('/user/notifications')}
                      aria-label="Notifications"
                      sx={navIconBtnSx}
                    >
                      <Bell size={21} strokeWidth={2} />
                    </IconButton>

                    {/* Messages — only icon that carries an unread count
                        badge per client direction. */}
                    <IconButton
                      onClick={() => navigate('/user/inbox')}
                      aria-label="Messages"
                      sx={navIconBtnSx}
                    >
                      <Badge
                        badgeContent={inboxCount > 0 ? inboxLabel : null}
                        sx={navBadgeSx}
                      >
                        <Mail size={21} strokeWidth={2} />
                      </Badge>
                    </IconButton>

                    {/* Watchlist — pure navigation, no badge */}
                    <IconButton
                      onClick={() => navigate('/user/watchlist')}
                      aria-label="Watchlist"
                      sx={navIconBtnSx}
                    >
                      <Heart size={21} strokeWidth={2} />
                    </IconButton>

                    <Box sx={{ width: '1px', height: 34, bgcolor: 'rgba(182, 138, 55, 0.25)', mx: 1.25 }} />

                    {/* Avatar + name — clean, no boxed pill, just hover */}
                    <Box
                      onClick={(e) => setAnchorEl(e.currentTarget)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        px: 1,
                        py: 0.5,
                        borderRadius: '999px',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease',
                        '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.08)' },
                      }}
                    >
                      <Avatar
                        src={user?.imgUrl}
                        alt={user?.name}
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: GOLD_DEEP,
                          fontSize: '1rem',
                          fontWeight: 700,
                          boxShadow: '0 0 0 2px rgba(182, 138, 55, 0.3)',
                        }}
                      >
                        {(user?.name || 'U')[0].toUpperCase()}
                      </Avatar>
                      <Box
                        sx={{
                          display: { xs: 'none', lg: 'block' },
                          fontSize: '0.92rem',
                          fontWeight: 600,
                          color: INK_HEADING,
                          maxWidth: 130,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          pr: 0.5,
                        }}
                      >
                        {user?.name || 'Member'}
                      </Box>
                    </Box>

                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={() => setAnchorEl(null)}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                      PaperProps={{
                        elevation: 0,
                        sx: {
                          mt: 1.5,
                          minWidth: 240,
                          borderRadius: '14px',
                          border: '1px solid rgba(182, 138, 55, 0.18)',
                          boxShadow:
                            '0 24px 50px -12px rgba(20, 18, 10, 0.25), 0 10px 20px -6px rgba(123, 90, 31, 0.18)',
                          bgcolor: 'rgba(252, 248, 238, 0.96)',
                          backdropFilter: 'blur(14px)',
                          py: 1,
                          overflow: 'visible',
                        },
                      }}
                      MenuListProps={{ sx: { py: 0 } }}
                    >
                      <Box sx={{ px: 2.25, py: 1.5 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            fontSize: '0.95rem',
                            fontWeight: 700,
                            color: INK_HEADING,
                          }}
                        >
                          {user?.name || 'Member'}
                          {user?.isAdmin && (
                            <Box sx={{ color: GOLD, display: 'flex', ml: 0.25 }} title="Verified">
                              <BadgeCheck size={14} strokeWidth={2.4} />
                            </Box>
                          )}
                        </Box>
                        {user?.email && (
                          <Box sx={{ fontSize: '0.76rem', color: INK_MUTED, mt: 0.4 }}>
                            {user.email}
                          </Box>
                        )}
                      </Box>
                      {[
                        { icon: LayoutDashboard, label: 'Dashboard', to: '/user' },
                        { icon: User, label: 'Profile', to: '/user/profile' },
                        { icon: Heart, label: 'Watchlist', to: '/user/watchlist' },
                        { icon: Mail, label: 'Messages', to: '/user/inbox' },
                      ].map((it) => (
                        <MenuItem
                          key={it.to}
                          onClick={() => {
                            setAnchorEl(null);
                            navigate(it.to);
                          }}
                          sx={{
                            mx: 1,
                            my: 0.25,
                            gap: 1.25,
                            fontSize: '0.9rem',
                            fontWeight: 500,
                            color: INK_BODY,
                            py: 1.1,
                            px: 1.5,
                            borderRadius: '8px',
                            '&:hover': {
                              bgcolor: 'rgba(182, 138, 55, 0.08)',
                              color: GOLD_DEEP,
                            },
                          }}
                        >
                          <it.icon size={16} strokeWidth={2} />
                          {it.label}
                        </MenuItem>
                      ))}
                      <Box sx={{ height: 1, bgcolor: 'rgba(182, 138, 55, 0.14)', mx: 2, my: 0.75 }} />
                      <MenuItem
                        onClick={handleLogout}
                        sx={{
                          mx: 1,
                          gap: 1.25,
                          fontSize: '0.9rem',
                          fontWeight: 500,
                          py: 1.1,
                          px: 1.5,
                          borderRadius: '8px',
                          color: '#B23A3A',
                          '&:hover': { bgcolor: 'rgba(178, 58, 58, 0.06)' },
                        }}
                      >
                        <LogOut size={16} strokeWidth={2} />
                        Log Out
                      </MenuItem>
                    </Menu>
                  </Stack>
                </Fade>
              )}
            </Box>

            {/* MOBILE — burger */}
            <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center' }}>
              <IconButton
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                sx={{
                  color: INK_HEADING,
                  bgcolor: 'rgba(182, 138, 55, 0.08)',
                  border: '1px solid rgba(182, 138, 55, 0.22)',
                  width: 42,
                  height: 42,
                  '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.15)' },
                }}
              >
                <MenuIcon size={20} strokeWidth={2} />
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '85%', sm: 360 },
            bgcolor: PAGE_BG,
            borderLeft: '1px solid rgba(182, 138, 55, 0.2)',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2.5,
            py: 2,
            borderBottom: '1px solid rgba(182, 138, 55, 0.18)',
          }}
        >
          <Box
            component="img"
            src={offMarketLogo}
            alt="Logo"
            sx={{ height: 38, width: 'auto', objectFit: 'contain' }}
          />
          <IconButton
            onClick={() => setDrawerOpen(false)}
            sx={{
              color: INK_HEADING,
              bgcolor: 'rgba(182, 138, 55, 0.08)',
              border: '1px solid rgba(182, 138, 55, 0.22)',
              width: 38,
              height: 38,
            }}
          >
            <CloseIcon size={18} strokeWidth={2} />
          </IconButton>
        </Box>

        <Box sx={{ px: 2.5, py: 3, display: 'flex', flexDirection: 'column', gap: 1, flexGrow: 1 }}>
          {/* User info card if logged in */}
          {isAuthenticated && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 2,
                mb: 2,
                borderRadius: '12px',
                bgcolor: 'rgba(182, 138, 55, 0.06)',
                border: '1px solid rgba(182, 138, 55, 0.2)',
              }}
            >
              <Avatar
                src={user?.imgUrl}
                alt={user?.name}
                sx={{
                  width: 44,
                  height: 44,
                  border: '2px solid rgba(182, 138, 55, 0.4)',
                  bgcolor: GOLD_DEEP,
                  fontSize: '1rem',
                  fontWeight: 700,
                }}
              >
                {(user?.name || 'U')[0].toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box
                    sx={{
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      color: INK_HEADING,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {user?.name || 'Member'}
                  </Box>
                  {user?.isAdmin && (
                    <Box sx={{ color: GOLD, display: 'flex', flexShrink: 0 }}>
                      <BadgeCheck size={14} strokeWidth={2.4} />
                    </Box>
                  )}
                </Box>
                {user?.email && (
                  <Box sx={{ fontSize: '0.75rem', color: INK_MUTED, mt: 0.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.email}
                  </Box>
                )}
              </Box>
            </Box>
          )}

          {/* Nav links */}
          <Stack spacing={0.5}>
            {links.map((link) => (
              <Box
                key={link.path}
                component={RouterLink}
                to={link.path}
                onClick={() => setDrawerOpen(false)}
                sx={{
                  px: 1.5,
                  py: 1.5,
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: isActive(link.path) ? GOLD_DEEP : INK_HEADING,
                  textDecoration: 'none',
                  borderRadius: '10px',
                  bgcolor: isActive(link.path) ? 'rgba(182, 138, 55, 0.1)' : 'transparent',
                  transition: 'all 0.2s ease',
                  '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.08)', color: GOLD_DEEP },
                }}
              >
                {link.label}
              </Box>
            ))}

            {isAuthenticated && (
              <>
                <Box sx={{ height: 1, bgcolor: 'rgba(182, 138, 55, 0.18)', my: 1.5 }} />
                <Box
                  component={RouterLink}
                  to="/user/inbox"
                  onClick={() => setDrawerOpen(false)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    px: 1.5,
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: INK_HEADING,
                    textDecoration: 'none',
                    borderRadius: '10px',
                    transition: 'all 0.2s ease',
                    '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.08)', color: GOLD_DEEP },
                  }}
                >
                  <Mail size={18} strokeWidth={2} />
                  Messages
                  {inboxCount > 0 && (
                    <Box
                      sx={{
                        ml: 'auto',
                        bgcolor: '#DC2626',
                        color: '#fff',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        px: 1.25,
                        py: 0.35,
                        borderRadius: '999px',
                        minWidth: 26,
                        textAlign: 'center',
                        boxShadow: '0 2px 6px rgba(220, 38, 38, 0.35)',
                      }}
                    >
                      {inboxLabel}
                    </Box>
                  )}
                </Box>
                <Box
                  component={RouterLink}
                  to="/user/profile"
                  onClick={() => setDrawerOpen(false)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    px: 1.5,
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: INK_HEADING,
                    textDecoration: 'none',
                    borderRadius: '10px',
                    transition: 'all 0.2s ease',
                    '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.08)', color: GOLD_DEEP },
                  }}
                >
                  <User size={18} strokeWidth={2} />
                  Profile
                </Box>
                <Box
                  component={RouterLink}
                  to="/user/watchlist"
                  onClick={() => setDrawerOpen(false)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    px: 1.5,
                    py: 1.5,
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: INK_HEADING,
                    textDecoration: 'none',
                    borderRadius: '10px',
                    transition: 'all 0.2s ease',
                    '&:hover': { bgcolor: 'rgba(182, 138, 55, 0.08)', color: GOLD_DEEP },
                  }}
                >
                  <Heart size={18} strokeWidth={2} />
                  Watchlist
                </Box>
              </>
            )}
          </Stack>

          <Box sx={{ mt: 'auto', pt: 3 }}>
            {!isAuthenticated ? (
              <Stack spacing={1.25}>
                <GoldCTA
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/signup');
                  }}
                >
                  Sign Up
                </GoldCTA>
                <Button
                  fullWidth
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/login');
                  }}
                  sx={{
                    py: 1.4,
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    fontSize: '0.78rem',
                    color: INK_BODY,
                    bgcolor: 'transparent',
                    border: '1.5px solid rgba(182, 138, 55, 0.35)',
                    borderRadius: '10px',
                    '&:hover': {
                      bgcolor: 'rgba(182, 138, 55, 0.06)',
                      borderColor: GOLD,
                      color: GOLD_DEEP,
                    },
                  }}
                >
                  Log In
                </Button>
              </Stack>
            ) : (
              <Stack spacing={1.25}>
                <GoldCTA
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/user/post-property');
                  }}
                >
                  Post a Deal
                </GoldCTA>
                <Button
                  fullWidth
                  onClick={() => {
                    setDrawerOpen(false);
                    handleLogout();
                  }}
                  startIcon={<LogOut size={16} strokeWidth={2} />}
                  sx={{
                    py: 1.4,
                    textTransform: 'none',
                    fontWeight: 600,
                    color: '#B23A3A',
                    bgcolor: 'transparent',
                    border: '1.5px solid rgba(178, 58, 58, 0.4)',
                    borderRadius: '10px',
                    '&:hover': {
                      bgcolor: 'rgba(178, 58, 58, 0.06)',
                      borderColor: '#B23A3A',
                    },
                  }}
                >
                  Log Out
                </Button>
              </Stack>
            )}
          </Box>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
