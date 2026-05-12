import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  Link,
  IconButton,
  Checkbox,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { ArrowRight, Mail, Lock } from 'lucide-react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

import api_service from '../../api/api_service';
import { useApp } from '../../context/AppContext';

const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const FORM_DARK_1 = '#2A2B2D';
const FORM_DARK_2 = '#171819';
const FORM_DARK_3 = '#0B0C0D';

const formGradient = `linear-gradient(180deg, ${FORM_DARK_1} 0%, ${FORM_DARK_2} 60%, ${FORM_DARK_3} 100%)`;
const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine = `linear-gradient(
  90deg,
  #8C6920 0%,
  #F5DC9A 25%,
  #B68A37 50%,
  #F5DC9A 75%,
  #8C6920 100%
)`;

const formFieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(255, 255, 255, 0.04)',
    color: '#fff',
    borderRadius: '8px',
    fontSize: '0.95rem',
    transition: 'all 0.25s ease',
    '& fieldset': { borderColor: 'rgba(201, 161, 78, 0.32)' },
    '&:hover fieldset': { borderColor: 'rgba(232, 199, 122, 0.55)' },
    '&.Mui-focused fieldset': {
      borderColor: GOLD_BRIGHT,
      borderWidth: '1.5px',
      boxShadow: '0 0 0 4px rgba(201, 161, 78, 0.14)',
    },
  },
  '& .MuiInputBase-input': { py: 1.4, px: 1.5 },
  '& .MuiInputBase-input::placeholder': {
    color: 'rgba(255, 255, 255, 0.42)',
    opacity: 1,
    fontStyle: 'italic',
  },
};

const FieldLabel = ({ children, required }) => (
  <Typography
    component="label"
    sx={{
      display: 'block',
      color: '#F0E9D6',
      fontSize: '0.78rem',
      fontWeight: 600,
      letterSpacing: '0.02em',
      mb: 0.85,
    }}
  >
    {children}
    {required && (
      <Box component="span" sx={{ color: GOLD_HIGHLIGHT, ml: 0.4 }}>
        *
      </Box>
    )}
  </Typography>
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
    <Box sx={{ width: '100%' }}>
      {/* Heading */}
      <Box sx={{ mb: 2.5, textAlign: 'left' }}>
        <Typography
          sx={{
            fontSize: { xs: '0.72rem', md: '0.78rem' },
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: GOLD_DEEP,
            mb: 1.25,
          }}
        >
          Welcome Back
        </Typography>
        <Typography
          component="h1"
          sx={{
            fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
            fontWeight: 700,
            fontSize: { xs: '1.85rem', md: '2.3rem' },
            lineHeight: 1.05,
            background: goldText,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            mb: 1.25,
            letterSpacing: '-0.015em',
          }}
        >
          Sign in to your account
        </Typography>
        <Typography
          sx={{
            color: INK_MUTED,
            fontSize: { xs: '0.88rem', md: '0.95rem' },
            lineHeight: 1.55,
          }}
        >
          Pick up where you left off — your matched deals are waiting.
        </Typography>
      </Box>

      {/* Dark form card */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          position: 'relative',
          borderRadius: '14px',
          p: { xs: 2.5, sm: 3.25 },
          background: formGradient,
          boxShadow:
            '0 24px 50px -16px rgba(20, 18, 10, 0.45), 0 10px 24px -8px rgba(20, 18, 10, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            padding: '1px',
            background:
              'linear-gradient(160deg, rgba(239, 213, 138, 0.55) 0%, rgba(201, 161, 78, 0.18) 25%, transparent 55%, rgba(201, 161, 78, 0.1) 80%, rgba(239, 213, 138, 0.4) 100%)',
            WebkitMask:
              'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            pointerEvents: 'none',
          },
        }}
      >
        <Box sx={{ mb: 2, position: 'relative', zIndex: 1 }}>
          <FieldLabel required>Email</FieldLabel>
          <TextField
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            fullWidth
            disabled={loading}
            autoComplete="email"
            autoFocus
            sx={formFieldSx}
            InputProps={{
              startAdornment: (
                <Box sx={{ color: 'rgba(239, 213, 138, 0.55)', display: 'flex', mr: 1 }}>
                  <Mail size={16} strokeWidth={2} />
                </Box>
              ),
            }}
          />
        </Box>

        <Box sx={{ mb: 1.25, position: 'relative', zIndex: 1 }}>
          <FieldLabel required>Password</FieldLabel>
          <TextField
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange}
            placeholder="Your password"
            fullWidth
            disabled={loading}
            autoComplete="current-password"
            sx={formFieldSx}
            InputProps={{
              startAdornment: (
                <Box sx={{ color: 'rgba(239, 213, 138, 0.55)', display: 'flex', mr: 1 }}>
                  <Lock size={16} strokeWidth={2} />
                </Box>
              ),
              endAdornment: (
                <IconButton
                  onClick={() => setShowPassword((v) => !v)}
                  edge="end"
                  size="small"
                  sx={{ color: 'rgba(239, 213, 138, 0.55)', '&:hover': { color: GOLD_HIGHLIGHT } }}
                >
                  {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
              ),
            }}
          />
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2.25,
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Box
            component="label"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              cursor: 'pointer',
              color: 'rgba(240, 233, 214, 0.75)',
              fontSize: '0.82rem',
              fontWeight: 500,
              userSelect: 'none',
            }}
          >
            <Checkbox
              size="small"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              sx={{
                color: 'rgba(239, 213, 138, 0.55)',
                '&.Mui-checked': { color: GOLD_BRIGHT },
                p: 0.5,
              }}
            />
            Remember me
          </Box>
          <Link
            component={RouterLink}
            to="/reset"
            sx={{
              color: GOLD_HIGHLIGHT,
              fontSize: '0.82rem',
              fontWeight: 600,
              textDecoration: 'none',
              borderBottom: '1px solid rgba(239, 213, 138, 0.4)',
              pb: '1px',
              '&:hover': { color: '#fff', borderColor: GOLD_HIGHLIGHT },
            }}
          >
            Forgot password?
          </Link>
        </Box>

        <Button
          type="submit"
          fullWidth
          disabled={loading}
          endIcon={<ArrowRight size={18} strokeWidth={2.2} />}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            py: 1.6,
            fontSize: '0.98rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'none',
            color: '#1B1408',
            background: goldButtonShine,
            borderRadius: '8px',
            border: '1px solid rgba(255, 235, 165, 0.55)',
            boxShadow:
              '0 12px 24px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
            transition: 'all 0.25s ease',
            zIndex: 1,
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: '-50%',
              width: '40%',
              height: '100%',
              background:
                'linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.35) 50%, transparent 100%)',
              transform: 'skewX(-20deg)',
              transition: 'left 0.7s ease',
            },
            '&:hover': {
              background: goldButtonShine,
              transform: 'translateY(-1px)',
              '&::after': { left: '120%' },
            },
            '&.Mui-disabled': { opacity: 0.7, color: '#1B1408' },
          }}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </Box>

      {/* Divider */}
      <Box sx={{ display: 'flex', alignItems: 'center', my: 2.25 }}>
        <Box sx={{ flex: 1, height: 1, bgcolor: 'rgba(182, 138, 55, 0.22)' }} />
        <Typography
          sx={{
            mx: 1.5,
            fontSize: '0.68rem',
            fontWeight: 600,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: INK_MUTED,
          }}
        >
          Or continue with
        </Typography>
        <Box sx={{ flex: 1, height: 1, bgcolor: 'rgba(182, 138, 55, 0.22)' }} />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2.5 }}>
        <GoogleOAuthProvider clientId="851212145505-cuf9u2dvcpme1kgjeqb4bcesu3ffe8vr.apps.googleusercontent.com">
          <GoogleLogin
            onSuccess={onGoogleSuccess}
            onError={() => toast.error('Google sign-in failed')}
            shape="pill"
            width={320}
          />
        </GoogleOAuthProvider>
      </Box>

      {/* Sign-up CTA card */}
      <Box
        sx={{
          mt: 1.5,
          p: 2,
          borderRadius: '12px',
          bgcolor: 'rgba(247, 243, 233, 0.6)',
          border: '1px solid rgba(182, 138, 55, 0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: INK_HEADING }}>
            New to DealsOffMarket?
          </Typography>
          <Typography sx={{ fontSize: '0.76rem', color: INK_MUTED, mt: 0.25 }}>
            Get instant access to off-market deals.
          </Typography>
        </Box>
        <Link
          component={RouterLink}
          to="/signup"
          sx={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            px: 2,
            py: 0.85,
            borderRadius: '999px',
            bgcolor: '#fff',
            color: GOLD_DEEP,
            fontSize: '0.82rem',
            fontWeight: 700,
            textDecoration: 'none',
            border: '1px solid rgba(182, 138, 55, 0.4)',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: 'rgba(182, 138, 55, 0.06)',
              borderColor: GOLD,
              color: GOLD,
            },
          }}
        >
          Create account
          <ArrowRight size={14} strokeWidth={2.4} />
        </Link>
      </Box>
    </Box>
  );
};

export default Login;
