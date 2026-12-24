import React, { useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Box, ButtonBase, CircularProgress, InputBase } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import RealEstateAgentOutlinedIcon from '@mui/icons-material/RealEstateAgentOutlined';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import PersonIcon from '@mui/icons-material/Person';
import CallIcon from '@mui/icons-material/Call';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { toast } from 'react-hot-toast';

import api_service from '../../api/api_service';
import { formatNameField } from '../../utils/formatName';
import useViewMode from '../../hooks/useViewMode';
import logo from '../../assets/offmarket-logo-transparent.webp';
import background from '../../assets/signup-bg.webp';

// The client's sign-up design: role cards on the dark photo, form on white.
const GOLD = 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)';
const GOLD_ACCENT = '#D9B65E';
const GOLD_DEEP = '#B88932';
const INK = '#111113';
const INK_SOFT = '#52525B';
const ON_DARK = '#FAFAFA';
const ON_DARK_SOFT = '#B4B4BC';
const HEAD = '"Mulish", sans-serif';
const BODY = '"Instrument Sans", sans-serif';
const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Mulish:wght@600;700;800&display=swap';
const GOOGLE_CLIENT_ID = '851212145505-cuf9u2dvcpme1kgjeqb4bcesu3ffe8vr.apps.googleusercontent.com';

const ROLES = {
  buyer: {
    icon: RealEstateAgentOutlinedIcon,
    title: <>I&apos;m a Buyer<br />/ Investor</>,
    points: ['Access exclusive off-market deals.', 'Set up a personalized Buy Box.', 'Receive alerts for matching properties.'],
    heading: <>Join the <Box component="span" sx={{ color: GOLD_DEEP }}>VIP</Box> Buyer List</>,
    subtitle: 'Get access to off-market deals that match your investment criteria.',
    guidance: "Next, we'll guide you to set up your personalized Buy Box. You can access both Buyer View and Seller View anytime.",
    start: '/user/buy-box',
    welcome: "Welcome! Let's set up your Buy Box.",
  },
  seller: {
    icon: HomeWorkOutlinedIcon,
    title: <>I&apos;m a Seller /<br />Property Owner</>,
    points: ['List off-market properties.', 'Connect with interested buyers.', 'Manage inquiries and offers.'],
    heading: 'Start Selling Your Property',
    subtitle: 'List your off-market properties and connect with interested buyers.',
    guidance: "Next, we'll guide you toward posting your first property. You can access both Buyer View and Seller View anytime.",
    start: '/user/post-property',
    welcome: "Welcome! Let's post your first property.",
  },
};

const RoleCard = ({ role, selected, onSelect }) => {
  const { icon: Icon, title, points } = ROLES[role];
  return (
    <ButtonBase
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(role)}
      sx={{
        position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start',
        p: { xs: 2.5, sm: 4 }, borderRadius: '16px', textAlign: 'center', fontFamily: BODY, color: ON_DARK,
        bgcolor: selected ? 'rgba(39,39,44,0.95)' : 'rgba(30,30,34,0.9)',
        border: '2px solid', borderColor: selected ? GOLD_ACCENT : 'rgba(113,113,122,0.6)',
        borderWidth: selected ? '2px' : '1px', m: selected ? 0 : '1px',
        transition: 'border-color 150ms ease-out, background-color 150ms ease-out',
        '&:hover': { borderColor: selected ? GOLD_ACCENT : 'rgba(217,182,94,0.8)' },
        '&.Mui-focusVisible': { outline: '2px solid #F5DF9B', outlineOffset: 2 },
      }}
    >
      <Box aria-hidden sx={{ position: 'absolute', top: 16, right: 16, width: 28, height: 28, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: selected ? GOLD_ACCENT : 'transparent', border: selected ? 'none' : '1px solid rgba(113,113,122,0.8)', color: INK }}>
        {selected && <CheckIcon sx={{ fontSize: 16 }} />}
      </Box>
      <Icon sx={{ fontSize: 40, color: selected ? GOLD_ACCENT : ON_DARK_SOFT, mb: 1 }} />
      <Box component="span" sx={{ fontFamily: HEAD, fontWeight: 700, fontSize: 20, lineHeight: '28px', mb: 2 }}>{title}</Box>
      <Box component="span" sx={{ display: 'flex', flexDirection: 'column', gap: 1, textAlign: 'left', width: '100%', color: ON_DARK_SOFT, fontSize: 14, lineHeight: '21px' }}>
        {points.map((point) => (
          <Box component="span" key={point} sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
            <CheckIcon sx={{ fontSize: 14, color: GOLD_ACCENT, mt: '3px', flexShrink: 0 }} />
            <span>{point}</span>
          </Box>
        ))}
      </Box>
    </ButtonBase>
  );
};

const Field = ({ label, icon, ...input }) => (
  <Box component="label" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
    <Box component="span" sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2px', lineHeight: '16px' }}>
      {label} <Box component="span" sx={{ color: GOLD_ACCENT }}>*</Box>
    </Box>
    <InputBase
      required
      fullWidth
      {...input}
      startAdornment={<Box aria-hidden sx={{ display: 'flex', color: ON_DARK_SOFT, mr: 1.25, '& svg': { fontSize: 16 } }}>{icon}</Box>}
      sx={{
        px: 1.5, height: 47, borderRadius: '10px', bgcolor: '#1E1E22', border: '1px solid #2E2E35', color: ON_DARK,
        fontFamily: BODY, fontSize: 14,
        '&.Mui-focused': { borderColor: GOLD_ACCENT, boxShadow: `0 0 0 1px ${GOLD_ACCENT}` },
        '& input::placeholder': { color: ON_DARK_SOFT, opacity: 1 },
        // Keep autofilled boxes dark.
        '& input:-webkit-autofill': { WebkitBoxShadow: '0 0 0 100px #1E1E22 inset', WebkitTextFillColor: ON_DARK },
      }}
    />
  </Box>
);

const Signup = () => {
  document.title = 'Get Instant Access — OffMarket';

  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'seller' ? 'seller' : 'buyer');
  // Lives outside the role, so switching cards keeps what was typed.
  const [formData, setFormData] = useState({ firstName: '', lastName: '', phone: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [, setViewMode] = useViewMode();
  const copy = ROLES[role];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: formatNameField(e.target.name, e.target.value) });
  };

  // A full page load: it starts the app signed in, straight on the right page.
  const go = (path, message) => {
    setViewMode(path === '/user/post-property' ? 'seller' : 'buyer');
    toast.success(message);
    setTimeout(() => window.location.assign(path), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      role,
    };
    if (!trimmed.firstName || !trimmed.lastName || !trimmed.email || !trimmed.phone) {
      toast.error('Please fill all the fields');
      return;
    }
    if (trimmed.phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid phone number.');
      return;
    }
    setLoading(true);
    try {
      const response = await api_service.leadSignup(trimmed);
      if (response?.data?.token) api_service.client.setAuthToken(response.data.token);
      go(copy.start, `${copy.welcome} We emailed you your login password.`);
    } catch (err) {
      toast.error(err?.message || 'Could not create account. Try again.');
      setLoading(false);
    }
  };

  const onGoogleSuccess = async (credential) => {
    try {
      const response = await api_service.googleLogin(credential.credential, role);
      const { user, isNewUser } = response.data || {};
      if (isNewUser) {
        go(copy.start, copy.welcome);
        return;
      }
      // Someone who already has an account: don't change it, just take them in.
      if (user?.signupRole === 'seller') {
        window.location.assign('/user');
        return;
      }
      const buybox = await api_service.getMyBoxBuy().catch(() => null);
      window.location.assign(buybox && !buybox.data?.not_found ? '/user' : '/user/buy-box');
    } catch (err) {
      toast.error(err?.message || 'Google sign-in failed');
    }
  };

  return (
    <Box component="main" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'repeat(2, minmax(0,1fr))' }, minHeight: '100vh', bgcolor: '#fff', fontFamily: BODY, color: INK }}>
      <link rel="stylesheet" href={FONTS} precedence="default" />

      <Box component="section" aria-label="Account role selection" sx={{ position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', bgcolor: '#0E0E10', color: ON_DARK, px: { xs: 2, sm: 4, lg: 6 }, py: { xs: 3, sm: 4, lg: 6 } }}>
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(180deg, rgba(14,14,16,0.7) 0%, rgba(14,14,16,0) 50%, rgba(14,14,16,0.85) 100%), linear-gradient(90deg, rgba(14,14,16,0.85) 0%, rgba(14,14,16,0.6) 50%, rgba(14,14,16,0.4) 100%), url(${background})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <Box component={RouterLink} to="/" title="Go to homepage" sx={{ position: 'relative', alignSelf: 'flex-start', display: 'inline-flex' }}>
          <Box component="img" src={logo} alt="DealsOffMarket" sx={{ height: { xs: 40, sm: 48 }, width: 'auto' }} />
        </Box>

        <Box sx={{ position: 'relative', width: '100%', maxWidth: 672, mx: 'auto', my: 'auto', pt: { xs: 4, lg: 6 } }}>
          <Box component="h1" sx={{ m: 0, mb: 1, fontFamily: HEAD, fontWeight: 700, fontSize: { xs: 28, md: 40 }, lineHeight: { xs: '36px', md: '48px' }, letterSpacing: '-0.5px' }}>
            What Are You Looking For?
          </Box>
          <Box component="p" sx={{ m: 0, mb: 4, fontSize: 16, lineHeight: '24px', color: ON_DARK_SOFT, maxWidth: '52ch' }}>
            Choose how you want to use DealsOffMarket and get a personalized experience.
          </Box>
          <Box role="radiogroup" aria-label="I am a" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'repeat(2, minmax(0,1fr))' }, gap: 2 }}>
            {Object.keys(ROLES).map((key) => (
              <RoleCard key={key} role={key} selected={role === key} onSelect={setRole} />
            ))}
          </Box>
        </Box>
      </Box>

      <Box component="section" aria-label="Account registration" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', px: { xs: 2, sm: 4, lg: 6 }, py: 4 }}>
        <Box sx={{ width: '100%', maxWidth: 512, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box aria-live="polite" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Box component="span" sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', color: INK_SOFT }}>GET INSTANT ACCESS</Box>
            <Box component="h2" sx={{ m: 0, fontFamily: HEAD, fontWeight: 700, fontSize: { xs: 28, md: 40 }, lineHeight: { xs: '36px', md: '48px' }, letterSpacing: '-0.5px' }}>{copy.heading}</Box>
            <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: '24px', color: INK_SOFT }}>{copy.subtitle}</Box>
          </Box>

          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ bgcolor: '#121215', border: '1px solid #2E2E35', borderRadius: '16px', p: { xs: 2.5, sm: 4 }, color: ON_DARK, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: 'repeat(2, minmax(0,1fr))' }, gap: 2 }}>
              <Field label="First Name" icon={<PersonIcon />} name="firstName" autoComplete="given-name" placeholder="First" value={formData.firstName} onChange={handleChange} disabled={loading} />
              <Field label="Last Name" icon={<PersonIcon />} name="lastName" autoComplete="family-name" placeholder="Last" value={formData.lastName} onChange={handleChange} disabled={loading} />
            </Box>
            <Field label="Phone" icon={<CallIcon />} name="phone" type="tel" autoComplete="tel" placeholder="(555) 555-5555" value={formData.phone} onChange={handleChange} disabled={loading} />
            <Field label="Email" icon={<MailOutlineIcon />} name="email" type="email" autoComplete="email" placeholder="you@domain.com" value={formData.email} onChange={handleChange} disabled={loading} />

            <Box sx={{ pt: 0.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <ButtonBase type="submit" disabled={loading} sx={{ width: '100%', height: 48, gap: 1, borderRadius: '10px', background: GOLD, color: INK, fontFamily: BODY, fontSize: 14, fontWeight: 600, '&:hover': { filter: 'brightness(1.05)' }, '&.Mui-focusVisible': { outline: '2px solid #F5DF9B', outlineOffset: 2 } }}>
                {loading ? <CircularProgress size={18} sx={{ color: INK }} /> : <>Create Account &amp; Continue <ArrowForwardIcon sx={{ fontSize: 17 }} /></>}
              </ButtonBase>
              <Box component="p" sx={{ m: 0, textAlign: 'center', textWrap: 'balance', fontSize: 13, lineHeight: '18px', color: ON_DARK_SOFT }}>{copy.guidance}</Box>
            </Box>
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
              <Box component="h3" sx={{ m: 0, fontFamily: HEAD, fontWeight: 700, fontSize: 16, lineHeight: '24px' }}>Already a member?</Box>
              <Box component="p" sx={{ m: 0, fontSize: 13, lineHeight: '18px', color: INK_SOFT }}>Welcome back — pick up where you left off.</Box>
            </Box>
            <Box component={RouterLink} to="/login" sx={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 2, py: 1, borderRadius: '999px', border: `1px solid ${GOLD_ACCENT}`, color: INK, fontSize: 12, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', '&:hover': { bgcolor: '#F4F4F6' } }}>
              Sign in <ArrowForwardIcon sx={{ fontSize: 15 }} />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Signup;
