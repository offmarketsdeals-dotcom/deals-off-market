import React, { useState, useEffect, useCallback } from 'react';
import { cleanPhone } from '../utils/contactValidation';
import {
  Dialog, Box, Typography, TextField, Button, IconButton, Slide,
  InputAdornment, CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LockIcon from '@mui/icons-material/Lock';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import apiService from '../api/api_service';
import { useApp } from '../context/AppContext';

const GOLD = '#B68A37';
const GOLD_LIGHT = '#EFD58A';
const STORAGE_KEY = 'vip_popup_dismissed';
const TRIGGER_DELAY = 35000; // 35 seconds
const SCROLL_THRESHOLD = 0.5; // 50%

const Transition = React.forwardRef((props, ref) => (
  <Slide direction="up" ref={ref} {...props} />
));

const VipPopup = () => {
  const { isAuthenticated, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const shouldShow = useCallback(() => {
    if (isAuthenticated) return false;
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      if (Date.now() - dismissedAt < 24 * 60 * 60 * 1000) return false;
    }
    return true;
  }, [isAuthenticated]);

  useEffect(() => {
    if (!shouldShow()) return;

    let triggered = false;
    const trigger = () => {
      if (triggered) return;
      triggered = true;
      setOpen(true);
    };

    const timer = setTimeout(trigger, TRIGGER_DELAY);

    const handleScroll = () => {
      const scrolled = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      if (scrolled >= SCROLL_THRESHOLD) trigger();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [shouldShow]);

  const handleClose = () => {
    setOpen(false);
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    if (!phone.trim() || phone.trim().length < 7) { setError('Valid phone number is required'); return; }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email.trim())) { setError('Valid email is required'); return; }

    setLoading(true);
    setError('');

    try {
      const response = await apiService.leadSignup({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
      });
      if (response?.data?.token) {
        apiService.client.setAuthToken(response.data.token);
      }
      if (response?.data?.user) {
        dispatch({ type: 'SET_USER', payload: response.data.user });
      }
      setSuccess(true);
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
      setTimeout(() => {
        setOpen(false);
        window.location.assign('/user/buy-box');
      }, 1500);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) return null;

  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3, overflow: 'hidden', mx: 1,
          background: 'linear-gradient(180deg, #1A1A1A 0%, #0D0D0D 100%)',
        },
      }}
    >
      {/* Close button */}
      <IconButton
        onClick={handleClose}
        sx={{ position: 'absolute', top: 8, right: 8, color: 'rgba(255,255,255,0.5)', zIndex: 1 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>

      <Box sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
        {/* Lock icon */}
        <Box sx={{
          width: 56, height: 56, borderRadius: '50%', mx: 'auto', mb: 2,
          background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(196,154,0,0.3)',
        }}>
          <LockIcon sx={{ fontSize: 28, color: '#1A1A1A' }} />
        </Box>

        {/* Headline */}
        <Typography sx={{
          fontWeight: 800, fontSize: { xs: 20, sm: 24 }, color: '#fff',
          lineHeight: 1.2, mb: 1,
        }}>
          Want deals like this{' '}
          <Box component="span" sx={{ color: GOLD_LIGHT }}>before everyone else?</Box>
        </Typography>

        <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', mb: 3, px: 1 }}>
          Join our VIP buyer list and get exclusive off-market deals sent directly to you — before they hit the market.
        </Typography>

        {success ? (
          <Box sx={{
            py: 3, px: 2, borderRadius: 2,
            bgcolor: 'rgba(46,125,50,0.15)', border: '1px solid rgba(46,125,50,0.3)',
          }}>
            <Typography sx={{ color: '#66BB6A', fontWeight: 700, fontSize: 18 }}>
              You're in! 🎉
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, mt: 0.5 }}>
              Redirecting you to set up your Buy Box...
            </Typography>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              placeholder="Your name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              size="small"
              sx={{
                mb: 1.5,
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.08)', color: '#fff', borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                  '&:hover fieldset': { borderColor: GOLD },
                  '&.Mui-focused fieldset': { borderColor: GOLD },
                },
                '& input::placeholder': { color: 'rgba(255,255,255,0.4)' },
              }}
            />

            <TextField
              fullWidth
              placeholder="Phone number *"
              value={phone}
              onChange={(e) => setPhone(cleanPhone(e.target.value))}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon sx={{ fontSize: 18, color: GOLD }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 1.5,
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.08)', color: '#fff', borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                  '&:hover fieldset': { borderColor: GOLD },
                  '&.Mui-focused fieldset': { borderColor: GOLD },
                },
                '& input::placeholder': { color: 'rgba(255,255,255,0.4)' },
              }}
            />

            <TextField
              fullWidth
              placeholder="Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ fontSize: 18, color: GOLD }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.08)', color: '#fff', borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                  '&:hover fieldset': { borderColor: GOLD },
                  '&.Mui-focused fieldset': { borderColor: GOLD },
                },
                '& input::placeholder': { color: 'rgba(255,255,255,0.4)' },
              }}
            />

            {error && (
              <Typography sx={{ color: '#EF5350', fontSize: 12, mb: 1.5, textAlign: 'left' }}>
                {error}
              </Typography>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                color: '#1A1A1A', fontWeight: 700, fontSize: 15, py: 1.2,
                borderRadius: 2, textTransform: 'none',
                boxShadow: '0 4px 16px rgba(196,154,0,0.3)',
                '&:hover': { background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', filter: 'brightness(1.05)' },
                '&:disabled': { opacity: 0.7 },
              }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: '#1A1A1A' }} /> : 'Get Early Access'}
            </Button>

            <Typography sx={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', mt: 1.5 }}>
              Most deals sell within 24–48 hours. No spam — only matching deals.
            </Typography>
          </Box>
        )}
      </Box>
    </Dialog>
  );
};

export default VipPopup;
