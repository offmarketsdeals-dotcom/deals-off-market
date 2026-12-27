import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, ButtonBase, Checkbox, CircularProgress, IconButton } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import RealEstateAgentOutlinedIcon from '@mui/icons-material/RealEstateAgentOutlined';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

import api_service from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import logo from '../../assets/offmarket-logo-transparent.webp';
import background from '../../assets/signup-bg.webp';
import { GOLD, GOLD_ACCENT, INK, INK_SOFT, ON_DARK, ON_DARK_SOFT, HEAD, BODY, FONTS, GOOGLE_CLIENT_ID, Field } from './authShared';

const AUDIENCES = [
  { icon: HomeWorkOutlinedIcon, title: <>For Property<br />Owners &amp; Agents</>, points: ['List your properties with ease', 'Connect with genuine buyers & tenants', 'Close deals faster and grow your business'] },
  { icon: RealEstateAgentOutlinedIcon, title: <>For<br />Customers</>, points: ['Explore verified listings', 'Contact agents or property owners directly', 'Find your perfect home or office hassle-free'] },
];

const AudienceCard = ({ icon: Icon, title, points }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: { xs: 2.5, sm: 4 }, borderRadius: '16px', textAlign: 'center', bgcolor: 'rgba(30,30,34,0.9)', border: '1px solid rgba(113,113,122,0.6)' }}>
    <Icon sx={{ fontSize: 40, color: GOLD_ACCENT, mb: 1 }} />
    <Box component="h2" sx={{ m: 0, mb: 2, fontFamily: HEAD, fontWeight: 700, fontSize: 20, lineHeight: '28px' }}>{title}</Box>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, textAlign: 'left', width: '100%', color: ON_DARK_SOFT, fontSize: 14, lineHeight: '21px' }}>
      {points.map((point) => (
        <Box key={point} sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
          <CheckIcon sx={{ fontSize: 14, color: GOLD_ACCENT, mt: '3px', flexShrink: 0 }} />
          <span>{point}</span>
        </Box>
      ))}
    </Box>
  </Box>
);

const Login = () => {
  document.title = 'Sign In — OffMarket';
  const navigate = useNavigate();
  const { dispatch } = useApp();

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const routeAfterLogin = async (user) => {
    dispatch({ type: 'SET_USER', payload: user });
    try {
      const buyboxResponse = await api_service.getMyBoxBuy();
      if (buyboxResponse.data?.not_found) {
        toast.success('Welcome back — finish setting up your Buy Box.');
        navigate('/user/buy-box', { replace: true });
        return;
      }
    } catch {
      // fall through to dashboard
    }
    toast.success('Welcome back.');
    navigate('/user', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Please fill all the details');
      return;
    }
    setLoading(true);
    try {
      const result = await api_service.login(formData);
      await routeAfterLogin(result.data.user);
    } catch (err) {
      toast.error(err?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const onGoogleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse.credential;
      const response = await api_service.googleLogin(token);
      await routeAfterLogin(response.data.user);
    } catch (err) {
      toast.error(err?.message || 'Google sign-in failed');
    }
  };

  return (
    <Box component="main" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'repeat(2, minmax(0,1fr))' }, minHeight: '100vh', bgcolor: '#fff', fontFamily: BODY, color: INK }}>
      <link rel="stylesheet" href={FONTS} precedence="default" />

      {/* On small screens the form comes first; the panel follows it. */}
      <Box component="section" aria-label="About DealsOffMarket" sx={{ order: { xs: 2, lg: 1 }, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', bgcolor: '#0E0E10', color: ON_DARK, px: { xs: 2, sm: 4, lg: 6 }, py: { xs: 3, sm: 4, lg: 6 } }}>
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(180deg, rgba(14,14,16,0.7) 0%, rgba(14,14,16,0) 50%, rgba(14,14,16,0.85) 100%), linear-gradient(90deg, rgba(14,14,16,0.85) 0%, rgba(14,14,16,0.6) 50%, rgba(14,14,16,0.4) 100%), url(${background})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <Box component={RouterLink} to="/" title="Go to homepage" sx={{ position: 'relative', alignSelf: 'flex-start', display: 'inline-flex' }}>
          <Box component="img" src={logo} alt="DealsOffMarket" sx={{ height: { xs: 40, sm: 48 }, width: 'auto' }} />
        </Box>

        <Box sx={{ position: 'relative', width: '100%', maxWidth: 672, mx: 'auto', my: 'auto', pt: { xs: 4, lg: 6 } }}>
          <Box component="h1" sx={{ m: 0, mb: 1, fontFamily: HEAD, fontWeight: 700, fontSize: { xs: 28, md: 40 }, lineHeight: { xs: '36px', md: '48px' }, letterSpacing: '-0.5px' }}>
            Deals Off Market
          </Box>
          <Box component="p" sx={{ m: 0, mb: 4, fontSize: 16, lineHeight: '24px', color: ON_DARK_SOFT, maxWidth: '52ch' }}>
            Get First Access to Off-Market Investment Deals
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'repeat(2, minmax(0,1fr))' }, gap: 2 }}>
            {AUDIENCES.map((audience, i) => <AudienceCard key={i} {...audience} />)}
          </Box>
        </Box>
      </Box>

      <Box component="section" aria-label="Sign in" sx={{ order: { xs: 1, lg: 2 }, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', px: { xs: 2, sm: 4, lg: 6 }, py: 4 }}>
        <Box sx={{ width: '100%', maxWidth: 512, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Box component="span" sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', color: INK_SOFT }}>WELCOME BACK</Box>
            <Box component="h2" sx={{ m: 0, fontFamily: HEAD, fontWeight: 700, fontSize: { xs: 28, md: 40 }, lineHeight: { xs: '36px', md: '48px' }, letterSpacing: '-0.5px' }}>Sign in to your account</Box>
            <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: '24px', color: INK_SOFT }}>Pick up where you left off — your matched deals are waiting.</Box>
          </Box>

          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ bgcolor: '#121215', border: '1px solid #2E2E35', borderRadius: '16px', p: { xs: 2.5, sm: 4 }, color: ON_DARK, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Field label="Email" icon={<MailOutlineIcon />} name="email" type="email" autoComplete="email" autoFocus placeholder="you@domain.com" value={formData.email} onChange={handleChange} disabled={loading} />
            <Field
              label="Password" icon={<LockOutlinedIcon />} name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" value={formData.password} onChange={handleChange} disabled={loading}
              endAdornment={(
                <IconButton onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} edge="end" size="small" sx={{ color: ON_DARK_SOFT, '&:hover': { color: GOLD_ACCENT } }}>
                  {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
              )}
            />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, fontSize: 13 }}>
              <Box component="label" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, cursor: 'pointer', color: ON_DARK_SOFT, userSelect: 'none' }}>
                <Checkbox size="small" checked={remember} onChange={(e) => setRemember(e.target.checked)} sx={{ p: 0.5, color: ON_DARK_SOFT, '&.Mui-checked': { color: GOLD_ACCENT } }} />
                Remember me
              </Box>
              <Box component={RouterLink} to="/reset" sx={{ color: GOLD_ACCENT, fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>Forgot password?</Box>
            </Box>

            <ButtonBase type="submit" disabled={loading} sx={{ width: '100%', height: 48, gap: 1, borderRadius: '10px', background: GOLD, color: INK, fontFamily: BODY, fontSize: 14, fontWeight: 600, '&:hover': { filter: 'brightness(1.05)' }, '&.Mui-focusVisible': { outline: '2px solid #F5DF9B', outlineOffset: 2 } }}>
              {loading ? <CircularProgress size={18} sx={{ color: INK }} /> : <>Sign In <ArrowForwardIcon sx={{ fontSize: 17 }} /></>}
            </ButtonBase>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 0.5 }}>
            <Box sx={{ height: '1px', flex: 1, bgcolor: '#E4E4E7' }} />
            <Box component="span" sx={{ fontSize: 12, fontWeight: 600, color: INK_SOFT, letterSpacing: '0.6px' }}>OR CONTINUE WITH</Box>
            <Box sx={{ height: '1px', flex: 1, bgcolor: '#E4E4E7' }} />
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'center', minHeight: 40 }}>
            <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
              <GoogleLogin onSuccess={onGoogleSuccess} onError={() => toast.error('Google sign-in failed')} shape="pill" size="large" text="signin_with" width={Math.min(320, window.innerWidth - 40)} />
            </GoogleOAuthProvider>
          </Box>

          <Box sx={{ border: '1px solid #E4E4E7', borderRadius: '12px', px: { xs: 2, sm: 3 }, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ minWidth: 0 }}>
              <Box component="h3" sx={{ m: 0, fontFamily: HEAD, fontWeight: 700, fontSize: 16, lineHeight: '24px' }}>New to DealsOffMarket?</Box>
              <Box component="p" sx={{ m: 0, fontSize: 13, lineHeight: '18px', color: INK_SOFT }}>Get instant access to off-market deals.</Box>
            </Box>
            <Box component={RouterLink} to="/signup" sx={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 2, py: 1, borderRadius: '999px', border: `1px solid ${GOLD_ACCENT}`, color: INK, fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', '&:hover': { bgcolor: '#F4F4F6' } }}>
              Create account <ArrowForwardIcon sx={{ fontSize: 15 }} />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
