import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Button,
  Box,
  Container,
  IconButton,
  useMediaQuery,
  useTheme,
  Drawer,
  Stack,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
  Fade,
} from '@mui/material';
import {
  Menu as MenuIcon,
  X as CloseIcon,
  ArrowRight,
  Inbox as InboxIcon,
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

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine = `linear-gradient(
  90deg,
  #6B4F1B 0%,
  #EFD58A 25%,
  #8C6920 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const NAV_HEIGHT = 76;

const NavLink = ({ to, children, active }) => (
  <Box
    component={RouterLink}
    to={to}
    sx={{
      position: 'relative',
      px: 1.5,
      py: 1,
      color: active ? GOLD_DEEP : INK_BODY,
      fontSize: '0.92rem',
      fontWeight: 600,
      letterSpacing: '0.01em',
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
      fontSize: '0.88rem',
      fontWeight: 700,
      letterSpacing: '0.04em',
      textTransform: 'none',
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
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { isAuthenticated, user, logout } = useApp();

  // Inbox notification count — fetches once on load + every 60s (real data only)
  const { data: notifData } = useQuery({
    queryKey: ['nav-notif-count'],
    queryFn: () => ApiService.getNotifications({ page: 1, limit: 1 }),
    enabled: isAuthenticated,
    staleTime: 60_000,
    refetchInterval: 60_000,
    retry: false,
  });
  const inboxCount = notifData?.pagination?.count || 0;
  const inboxLabel = inboxCount > 99 ? '99+' : inboxCount;

  const handleLogout = () => {
    logout();
    navigate('/');
    setAnchorEl(null);
  };

  const isActive = (path) => location.pathname === path;

  // Common: Logo
  const Logo = (
    <Box
      component={RouterLink}
      to="/"
      sx={{
        display: 'flex',
        alignItems: 'center',
        textDecoration: 'none',
        flexShrink: 0,
      }}
    >
      <Box
        component="img"
        src={offMarketLogo}
        alt="Deals Off Market"
        sx={{
          height: 48,
          width: 'auto',
          maxWidth: 140,
          objectFit: 'contain',
          objectPosition: 'left center',
          transition: 'transform 0.2s ease',
          '&:hover': { transform: 'scale(1.02)' },
        }}
      />
    </Box>
  );

  // Center nav links — different for guest vs logged-in
  const guestLinks = [
    { label: 'Buy Deals', path: '/search' },
    { label: 'Sell Your Deal', path: '/sell-my-house-ohio' },
  ];
  const loggedInLinks = [
    { label: 'View Deals', path: '/search' },
    { label: 'Sell Your Deal', path: '/sell-my-house-ohio' },
    { label: 'Dashboard', path: '/user' },
  ];
  const links = isAuthenticated ? loggedInLinks : guestLinks;

  return (
    <>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: 'rgba(247, 243, 233, 0.88)',
          backdropFilter: 'blur(12px)',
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
            }}
          >
          {/* LEFT — Logo */}
          {Logo}

          {/* CENTER — Desktop nav links */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 1.5,
              flex: 1,
              justifyContent: 'center',
            }}
          >
            {links.map((link) => (
              <NavLink key={link.path} to={link.path} active={isActive(link.path)}>
                {link.label}
              </NavLink>
            ))}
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
                <Box>
                  <GoldCTA
                    to="/signup"
                    endIcon={<ArrowRight size={16} strokeWidth={2.2} />}
                  >
                    Get Instant Access
                  </GoldCTA>
                </Box>
              </Fade>
            ) : (
              <Fade in timeout={300}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  {/* Inbox with badge */}
                  <IconButton
                    onClick={() => navigate('/user/inbox')}
                    aria-label="Inbox"
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: 'rgba(182, 138, 55, 0.08)',
                      border: '1px solid rgba(182, 138, 55, 0.22)',
                      color: GOLD_DEEP,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: 'rgba(182, 138, 55, 0.15)',
                        borderColor: 'rgba(182, 138, 55, 0.4)',
                      },
                    }}
                  >
                    <Badge
                      badgeContent={inboxCount > 0 ? inboxLabel : null}
                      sx={{
                        '& .MuiBadge-badge': {
                          bgcolor: '#DC2626',
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          minWidth: 18,
                          height: 18,
                          padding: '0 5px',
                          border: '2px solid rgba(247, 243, 233, 0.95)',
                        },
                      }}
                    >
                      <InboxIcon size={18} strokeWidth={2} />
                    </Badge>
                  </IconButton>

                  {/* Avatar + dropdown */}
                  <Box
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      px: 1,
                      py: 0.6,
                      borderRadius: '999px',
                      bgcolor: 'rgba(182, 138, 55, 0.06)',
                      border: '1px solid rgba(182, 138, 55, 0.2)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: 'rgba(182, 138, 55, 0.12)',
                        borderColor: 'rgba(182, 138, 55, 0.4)',
                      },
                    }}
                  >
                    <Avatar
                      src={user?.imgUrl}
                      alt={user?.name}
                      sx={{
                        width: 32,
                        height: 32,
                        border: '1.5px solid rgba(182, 138, 55, 0.5)',
                        bgcolor: GOLD_DEEP,
                        fontSize: '0.85rem',
                        fontWeight: 700,
                      }}
                    >
                      {(user?.name || 'U')[0].toUpperCase()}
                    </Avatar>
                    <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.5, pr: 0.5 }}>
                      <Box
                        sx={{
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          color: INK_HEADING,
                          maxWidth: 110,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {user?.name || 'Member'}
                      </Box>
                      {user?.isAdmin && (
                        <Box sx={{ color: GOLD, display: 'flex', flexShrink: 0 }} title="Verified">
                          <BadgeCheck size={15} strokeWidth={2.4} />
                        </Box>
                      )}
                    </Box>
                  </Box>

                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    PaperProps={{
                      sx: {
                        mt: 1.25,
                        minWidth: 220,
                        borderRadius: '12px',
                        border: '1px solid rgba(182, 138, 55, 0.2)',
                        boxShadow:
                          '0 18px 40px -12px rgba(123, 90, 31, 0.25), 0 6px 16px -4px rgba(20, 18, 10, 0.15)',
                        bgcolor: 'rgba(247, 243, 233, 0.96)',
                        backdropFilter: 'blur(10px)',
                        py: 0.5,
                      },
                    }}
                  >
                    <Box sx={{ px: 2, py: 1.25 }}>
                      <Box sx={{ fontSize: '0.92rem', fontWeight: 700, color: INK_HEADING }}>
                        {user?.name || 'Member'}
                      </Box>
                      {user?.email && (
                        <Box sx={{ fontSize: '0.75rem', color: INK_MUTED, mt: 0.25 }}>
                          {user.email}
                        </Box>
                      )}
                    </Box>
                    <Divider sx={{ borderColor: 'rgba(182, 138, 55, 0.18)', mx: 1 }} />
                    <MenuItem
                      onClick={() => {
                        setAnchorEl(null);
                        navigate('/user');
                      }}
                      sx={{ gap: 1.25, fontSize: '0.88rem', py: 1.1 }}
                    >
                      <LayoutDashboard size={16} color={GOLD_DEEP} strokeWidth={2} />
                      Dashboard
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setAnchorEl(null);
                        navigate('/user/profile');
                      }}
                      sx={{ gap: 1.25, fontSize: '0.88rem', py: 1.1 }}
                    >
                      <User size={16} color={GOLD_DEEP} strokeWidth={2} />
                      My Profile
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setAnchorEl(null);
                        navigate('/user/watchlist');
                      }}
                      sx={{ gap: 1.25, fontSize: '0.88rem', py: 1.1 }}
                    >
                      <Heart size={16} color={GOLD_DEEP} strokeWidth={2} />
                      Watchlist
                    </MenuItem>
                    <Divider sx={{ borderColor: 'rgba(182, 138, 55, 0.18)', mx: 1 }} />
                    <MenuItem
                      onClick={handleLogout}
                      sx={{
                        gap: 1.25,
                        fontSize: '0.88rem',
                        py: 1.1,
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
                  fontSize: '1rem',
                  fontWeight: 600,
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
                <Divider sx={{ my: 1.5, borderColor: 'rgba(182, 138, 55, 0.18)' }} />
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
                  <InboxIcon size={18} strokeWidth={2} />
                  Inbox
                  {inboxCount > 0 && (
                    <Box
                      sx={{
                        ml: 'auto',
                        bgcolor: '#DC2626',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        px: 1,
                        py: 0.25,
                        borderRadius: '999px',
                        minWidth: 22,
                        textAlign: 'center',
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
                  My Profile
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
              <GoldCTA
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/signup');
                }}
                endIcon={<ArrowRight size={16} strokeWidth={2.2} />}
              >
                Get Instant Access
              </GoldCTA>
            ) : (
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
            )}
          </Box>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
