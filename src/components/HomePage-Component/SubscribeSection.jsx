import React, { useState } from 'react';
import {
  Box,
  Container,
  TextField,
  Button,
  Snackbar,
  Alert,
  Typography,
  CircularProgress,
  Checkbox,
} from '@mui/material';
import { Mail, Phone, ArrowRight } from 'lucide-react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import ExpertCard from './ExpertCard';
import SectionHeader from './SectionHeader';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';

const PAGE_BG = '#F7F3E9';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const FORM_DARK_1 = '#2A2B2D';
const FORM_DARK_2 = '#171819';
const FORM_DARK_3 = '#0B0C0D';

const formGradient = `linear-gradient(180deg, ${FORM_DARK_1} 0%, ${FORM_DARK_2} 60%, ${FORM_DARK_3} 100%)`;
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
  '& .MuiInputBase-input': { py: 1.5, px: 1.75 },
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
      letterSpacing: '0.04em',
      mb: 0.85,
    }}
  >
    {children}
    {required && (
      <Box component="span" sx={{ color: GOLD_HIGHLIGHT, ml: 0.4 }}>*</Box>
    )}
  </Typography>
);

// Registered Brand/DBA for the Toll-Free Verification + A2P sample messages.
// GHL's compliant opt-in form requires the business name shown in the SMS
// disclosure to EXACTLY match this. Do NOT change without re-checking the
// GHL registration — a mismatch fails carrier review.
const SMS_BRAND = 'Deals Off Market';
const SMS_NUMBER = '877-836-7008';

// A single SMS-consent checkbox row. GHL requires TWO independent, optional
// checkboxes — one for transactional, one for marketing — each disclosing
// who is sending, the message type, frequency, rates, HELP and STOP. Neither
// may be required to submit the form.
const SmsConsentRow = ({ checked, onToggle, label }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
    <Checkbox
      checked={checked}
      onChange={(e) => onToggle(e.target.checked)}
      sx={{
        p: 0,
        mt: 0.1,
        color: 'rgba(239, 213, 138, 0.55)',
        '&.Mui-checked': { color: GOLD_BRIGHT },
        '& .MuiSvgIcon-root': { fontSize: 20 },
      }}
    />
    <Box sx={{ flex: 1, cursor: 'pointer' }} onClick={() => onToggle(!checked)}>
      <Typography sx={{ fontSize: '0.82rem', color: '#F0E9D6', lineHeight: 1.45 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.72rem',
          color: 'rgba(240, 233, 214, 0.5)',
          lineHeight: 1.5,
          mt: 0.3,
          fontStyle: 'italic',
        }}
      >
        Message frequency may vary. Message &amp; data rates may apply. Text{' '}
        <strong>HELP</strong> to {SMS_NUMBER} for help. Text <strong>STOP</strong>{' '}
        to {SMS_NUMBER} to cancel.
      </Typography>
    </Box>
  </Box>
);

const SubscribeSection = () => {
  const navigate = useNavigate();
  const { dispatch, isAuthenticated } = useApp();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  // GHL's compliant opt-in form requires SMS consent to be split into TWO
  // independent, OPTIONAL, never-pre-checked checkboxes — transactional
  // (alerts/reminders/notifications) kept separate from marketing/promotional.
  // Neither may be required to submit; the account is still created without
  // them (email alerts only). Both states are forwarded to the backend so SMS
  // stays off for anyone who didn't explicitly opt in.
  const [smsTransactional, setSmsTransactional] = useState(false);
  const [smsMarketing, setSmsMarketing] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  // `redirecting` is just a brief "Setting up your account..." overlay shown
  // while we hard-navigate to /user/buy-box. We use a full-page nav instead
  // of react-router's navigate() because the router is regenerated when
  // auth state changes (router/index.jsx) — that would unmount this
  // component and stale-out the navigate reference, killing the redirect.
  const [redirecting, setRedirecting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Real onboarding flow per client spec:
  //   First name / Last name / Phone / Email
  //     → auto account creation (random password emailed)
  //     → redirect to Buy Box setup
  //
  // Implementation note: we use window.location.assign (hard nav) rather
  // than react-router navigate() because the router regenerates on auth
  // state change — that would unmount this component mid-flight and the
  // navigate reference would go stale. A hard nav is the simplest robust
  // way to guarantee the redirect actually fires.
  const goToBuyBox = () => {
    window.location.assign('/user/buy-box');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      // Already a member — straight to Buy Box.
      toast.success("You're already a member — set up your Buy Box.");
      goToBuyBox();
      return;
    }
    if (!form.firstName || !form.lastName || !form.email || !form.phone) {
      setMessage({
        type: 'error',
        text: 'Please fill all four fields to claim your VIP access.',
      });
      setOpenSnackbar(true);
      return;
    }
    if ((form.phone || '').replace(/\D/g, '').length < 10) {
      setMessage({ type: 'error', text: 'Please enter a valid phone number.' });
      setOpenSnackbar(true);
      return;
    }
    if (!termsAccepted) {
      setMessage({ type: 'error', text: 'Please agree to the Terms of Service and Privacy Policy.' });
      setOpenSnackbar(true);
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      // Pass SMS consent state to backend so it can flip the user's
      // SMS notification preference at signup time. `smsConsent` (either box
      // ticked) keeps backwards compatibility; the granular transactional /
      // marketing flags are forwarded too and ignored if unsupported.
      const smsConsent = smsTransactional || smsMarketing;
      const response = await ApiService.leadSignup({
        ...form,
        smsConsent,
        smsTransactionalConsent: smsTransactional,
        smsMarketingConsent: smsMarketing,
      });
      if (response?.data?.token) {
        ApiService.client.setAuthToken(response.data.token);
      }
      const user = response?.data?.user;
      if (user) {
        dispatch({ type: 'SET_USER', payload: user });
      }
      toast.success("Welcome — let's set up your Buy Box.");
      setRedirecting(true);
      // Tiny delay (~250ms) so the toast paints before the hard nav.
      setTimeout(goToBuyBox, 250);
    } catch (err) {
      const text =
        err?.message ||
        (err?.statusCode === 409
          ? "You're already a member — sign in instead."
          : 'Submission failed. Please try again.');
      setMessage({ type: 'error', text });
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      id="subscribe"
      sx={{
        py: { xs: 6, md: 9 },
        background:
          'linear-gradient(180deg, #F7F3E9 0%, #FBF7EC 100%)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(182, 138, 55, 0.4) 50%, transparent 100%)',
        },
      }}
    >
      <Container maxWidth="lg">
        <SectionHeader
          eyebrow="Join the VIP List"
          title="Get Off-Market Deals Before Everyone Else"
          subtitle="Real investment opportunities sent directly to your inbox."
        />

        <Box
          sx={{
            maxWidth: 760,
            mx: 'auto',
            mb: { xs: 4, md: 6 },
          }}
        >
          {redirecting ? (
            <Box
              sx={{
                p: { xs: 3, md: 3.5 },
                borderRadius: '14px',
                background:
                  'linear-gradient(135deg, #1B5E20 0%, #0F3F18 100%)',
                color: '#fff',
                textAlign: 'center',
                boxShadow:
                  '0 14px 30px -10px rgba(61, 92, 54, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.75,
                flexWrap: 'wrap',
              }}
            >
              <CircularProgress
                size={20}
                thickness={5}
                sx={{ color: GOLD_HIGHLIGHT }}
              />
              <Typography
                sx={{
                  fontFamily:
                    '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                  fontWeight: 700,
                  fontSize: { xs: '0.95rem', md: '1rem' },
                  letterSpacing: '0.02em',
                }}
              >
                Account created — redirecting to your Buy Box setup…
              </Typography>
            </Box>
          ) : (
            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
              autoComplete="off"
              sx={{
                position: 'relative',
                p: { xs: 3, sm: 4, md: 4.5 },
                borderRadius: '14px',
                background: formGradient,
                boxShadow:
                  '0 30px 60px -20px rgba(20, 18, 10, 0.5), 0 12px 30px -10px rgba(20, 18, 10, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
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
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2.5,
                  mb: 2.5,
                }}
              >
                <Box>
                  <FieldLabel required>First Name</FieldLabel>
                  <TextField
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    fullWidth
                    required
                    sx={formFieldSx}
                  />
                </Box>
                <Box>
                  <FieldLabel required>Last Name</FieldLabel>
                  <TextField
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    fullWidth
                    required
                    sx={formFieldSx}
                  />
                </Box>
              </Box>

              <Box sx={{ mb: 2.5 }}>
                <FieldLabel required>Phone</FieldLabel>
                <TextField
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="(555) 555-5555"
                  fullWidth
                  required
                  sx={formFieldSx}
                  InputProps={{
                    startAdornment: (
                      <Box
                        sx={{
                          color: 'rgba(239, 213, 138, 0.55)',
                          display: 'flex',
                          mr: 1,
                        }}
                      >
                        <Phone size={16} strokeWidth={2} />
                      </Box>
                    ),
                  }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <FieldLabel required>Email</FieldLabel>
                <TextField
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  fullWidth
                  required
                  sx={formFieldSx}
                  InputProps={{
                    startAdornment: (
                      <Box
                        sx={{
                          color: 'rgba(239, 213, 138, 0.55)',
                          display: 'flex',
                          mr: 1,
                        }}
                      >
                        <Mail size={16} strokeWidth={2} />
                      </Box>
                    ),
                  }}
                />
              </Box>

              <Box sx={{ mb: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <SmsConsentRow
                  checked={smsTransactional}
                  onToggle={setSmsTransactional}
                  label={`I consent to receive transactional texts (account alerts, reminders, and notifications) from ${SMS_BRAND} at the phone number provided.`}
                />

                <SmsConsentRow
                  checked={smsMarketing}
                  onToggle={setSmsMarketing}
                  label={`I consent to receive marketing & promotional texts (new off-market deals matching my Buy Box) from ${SMS_BRAND} at the phone number provided.`}
                />

                <Typography
                  sx={{
                    fontSize: '0.72rem',
                    color: 'rgba(240, 233, 214, 0.55)',
                    lineHeight: 1.5,
                    pl: 3.5,
                  }}
                >
                  Both SMS options are optional — your account is created and works
                  with email alerts whether or not you opt in. SMS consent is not a
                  condition of purchase and is never shared with third parties.
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Checkbox
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    sx={{
                      p: 0,
                      color: 'rgba(239, 213, 138, 0.55)',
                      '&.Mui-checked': { color: GOLD_BRIGHT },
                      '& .MuiSvgIcon-root': { fontSize: 20 },
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: '0.82rem',
                      color: '#F0E9D6',
                      lineHeight: 1.45,
                      cursor: 'pointer',
                    }}
                    onClick={() => setTermsAccepted((v) => !v)}
                  >
                    I agree to the{' '}
                    <Box
                      component={RouterLink}
                      to="/terms-of-use"
                      target="_blank"
                      onClick={(e) => e.stopPropagation()}
                      sx={{ color: GOLD_BRIGHT, textDecoration: 'underline', '&:hover': { color: GOLD_HIGHLIGHT } }}
                    >
                      Terms of Service
                    </Box>{' '}
                    and{' '}
                    <Box
                      component={RouterLink}
                      to="/privacy-policy"
                      target="_blank"
                      onClick={(e) => e.stopPropagation()}
                      sx={{ color: GOLD_BRIGHT, textDecoration: 'underline', '&:hover': { color: GOLD_HIGHLIGHT } }}
                    >
                      Privacy Policy
                    </Box>
                  </Typography>
                </Box>
              </Box>

              <Button
                type="submit"
                fullWidth
                disabled={loading}
                endIcon={<ArrowRight size={18} strokeWidth={2.2} />}
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  py: 1.7,
                  fontSize: '1rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  textTransform: 'none',
                  color: '#1B1408',
                  background: goldButtonShine,
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 235, 165, 0.55)',
                  boxShadow:
                    '0 12px 24px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                  transition: 'all 0.25s ease',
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
                {loading ? 'Submitting...' : 'Get VIP Access'}
              </Button>
            </Box>
          )}
        </Box>

        <Snackbar
          open={openSnackbar}
          autoHideDuration={4000}
          onClose={() => setOpenSnackbar(false)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          {message && (
            <Alert
              onClose={() => setOpenSnackbar(false)}
              severity={message.type}
              sx={{ width: '100%', mt: 8 }}
            >
              {message.text}
            </Alert>
          )}
        </Snackbar>

        <ExpertCard />
      </Container>
    </Box>
  );
};

export default SubscribeSection;
