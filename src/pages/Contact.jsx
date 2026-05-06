import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Stack,
  InputAdornment,
} from '@mui/material';
import {
  Key,
  PaintRoller,
  Wallet,
  Handshake,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  Mail,
  Eye,
  Star,
  User,
  Phone as PhoneIcon,
} from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import Navbar from '../layouts/Navbar';
import ApiService from '../api/api_service';
import toast from 'react-hot-toast';

const GOLD = '#C49A00';
const GOLD_LIGHT = '#E5C76B';
const GOLD_BRIGHT = '#F2D27A';
const GOLD_DEEP = '#8C6D00';
const CHARCOAL = '#0A0A0C';

const goldGradient = `linear-gradient(135deg, ${GOLD_BRIGHT} 0%, ${GOLD} 50%, ${GOLD_DEEP} 100%)`;
const goldButtonGrad = `linear-gradient(180deg, ${GOLD_BRIGHT} 0%, ${GOLD} 55%, ${GOLD_DEEP} 100%)`;
const goldCardGrad = `linear-gradient(135deg, ${GOLD_BRIGHT} 0%, ${GOLD} 55%, ${GOLD_DEEP} 100%)`;

const inputSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(255, 255, 255, 0.025)',
    color: '#fff',
    borderRadius: 1.5,
    fontSize: '0.95rem',
    transition: 'all 0.25s ease',
    '& fieldset': {
      borderColor: 'rgba(196, 154, 0, 0.28)',
      transition: 'all 0.25s ease',
    },
    '&:hover fieldset': {
      borderColor: 'rgba(196, 154, 0, 0.55)',
    },
    '&.Mui-focused fieldset': {
      borderColor: GOLD,
      borderWidth: '1.5px',
      boxShadow: '0 0 0 4px rgba(196, 154, 0, 0.12)',
    },
  },
  '& .MuiInputBase-input': {
    py: 1.4,
  },
  '& .MuiInputBase-input::placeholder': {
    color: 'rgba(255, 255, 255, 0.42)',
    opacity: 1,
  },
};

const FieldLabel = ({ children }) => (
  <Typography
    component="label"
    sx={{
      display: 'block',
      color: '#EDE3C2',
      fontSize: '0.72rem',
      fontWeight: 600,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      mb: 0.85,
    }}
  >
    {children}
  </Typography>
);

const BuyBoxIcon = ({ Icon }) => (
  <Box
    sx={{
      width: 44,
      height: 44,
      borderRadius: '50%',
      background: 'rgba(0, 0, 0, 0.22)',
      border: '1px solid rgba(0, 0, 0, 0.3)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.3)',
    }}
  >
    <Icon size={20} strokeWidth={1.9} color="#1a1407" />
  </Box>
);

const TrustBadge = ({ label, withStar }) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.65,
      px: 1.5,
      py: 0.85,
      borderRadius: 1.5,
      border: '1px solid rgba(196, 154, 0, 0.4)',
      background:
        'linear-gradient(135deg, rgba(196, 154, 0, 0.10) 0%, rgba(196, 154, 0, 0.03) 100%)',
    }}
  >
    {withStar ? (
      <Star size={13} color={GOLD_LIGHT} fill={GOLD_LIGHT} />
    ) : (
      <ShieldCheck size={14} color={GOLD_LIGHT} strokeWidth={2.2} />
    )}
    <Typography
      sx={{
        color: GOLD_LIGHT,
        fontSize: '0.68rem',
        fontWeight: 700,
        letterSpacing: '0.1em',
      }}
    >
      {label}
    </Typography>
  </Box>
);

const Contact = () => {
  useEffect(() => {
    document.title = 'Contact Us | Deals Off Market';
    const main = document.querySelector('main');
    const prevBg = main?.style.backgroundColor;
    if (main) main.style.backgroundColor = '#0A0A0C';
    return () => {
      if (main) main.style.backgroundColor = prevBg || '';
    };
  }, []);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    message: '',
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage('');
    try {
      await ApiService.contactUsForm(form);
      setForm({ firstName: '', lastName: '', phone: '', email: '', message: '' });
      setSuccessMessage('Your message has been sent successfully. We will get back to you shortly.');
      toast.success('Message sent successfully');
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setSuccessMessage('Something went wrong. Please try again later.');
      toast.error('Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <Box
        sx={{
          position: 'relative',
          background: `radial-gradient(1100px 600px at 90% -5%, rgba(196, 154, 0, 0.22) 0%, transparent 55%),
                       radial-gradient(900px 500px at -8% 105%, rgba(196, 154, 0, 0.12) 0%, transparent 60%),
                       linear-gradient(180deg, ${CHARCOAL} 0%, #050506 100%)`,
          color: '#fff',
          minHeight: 'auto',
          overflow: 'hidden',
        }}
      >
        {/* Ambient orbs */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: 60,
            right: -140,
            width: 420,
            height: 420,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(196, 154, 0, 0.22) 0%, transparent 70%)',
            filter: 'blur(50px)',
            pointerEvents: 'none',
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            bottom: 120,
            left: -120,
            width: 360,
            height: 360,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(196, 154, 0, 0.14) 0%, transparent 70%)',
            filter: 'blur(50px)',
            pointerEvents: 'none',
          }}
        />

        <Container
          maxWidth="lg"
          sx={{ position: 'relative', py: { xs: 6, md: 10 } }}
        >
          {/* Hero */}
          <Box sx={{ mb: { xs: 5, md: 7 }, maxWidth: 880 }}>
            <Typography
              component="h1"
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: { xs: '3rem', sm: '4rem', md: '5rem' },
                lineHeight: 1.0,
                background: goldGradient,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                mb: 2,
                letterSpacing: '-0.02em',
              }}
            >
              Contact Us
            </Typography>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: { xs: '1.05rem', md: '1.35rem' },
                color: '#F4F1E6',
                letterSpacing: '0.04em',
                lineHeight: 1.4,
                mb: 1.75,
                textTransform: 'uppercase',
              }}
            >
              Cleveland's Premier Off-Market Real Estate Investments.
              <br />
              Connect With Us.
            </Typography>
            <Typography
              sx={{
                color: 'rgba(255, 255, 255, 0.62)',
                fontSize: { xs: '0.95rem', md: '1.02rem' },
                maxWidth: 640,
                lineHeight: 1.7,
              }}
            >
              Our company provides excellent investment opportunities that are not publicly available.
              Tell us a little about yourself and our team will be in touch.
            </Typography>
          </Box>

          {/* Two-column layout using CSS Grid (reliable across MUI versions) */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.25fr 1fr' },
              gap: { xs: 4, md: 5 },
              alignItems: 'start',
            }}
          >
            {/* LEFT — Floating contact form */}
            <Box>
              <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{
                  position: 'relative',
                  borderRadius: 3,
                  p: { xs: 3, sm: 4, md: 5 },
                  background:
                    'linear-gradient(160deg, rgba(28, 28, 32, 0.88) 0%, rgba(12, 12, 14, 0.95) 100%)',
                  border: '1px solid rgba(196, 154, 0, 0.22)',
                  backdropFilter: 'blur(14px)',
                  boxShadow:
                    '0 30px 80px rgba(0, 0, 0, 0.6), 0 0 1px rgba(196, 154, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 'inherit',
                    padding: '1px',
                    background:
                      'linear-gradient(135deg, rgba(229, 199, 107, 0.5) 0%, rgba(196, 154, 0, 0.05) 30%, transparent 60%, rgba(196, 154, 0, 0.3) 100%)',
                    WebkitMask:
                      'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                    WebkitMaskComposite: 'xor',
                    maskComposite: 'exclude',
                    pointerEvents: 'none',
                  },
                }}
              >
                {/* Name row */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 2.5,
                    mb: 2.5,
                  }}
                >
                  <Box>
                    <FieldLabel>First Name</FieldLabel>
                    <TextField
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="John"
                      fullWidth
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <User size={16} color="rgba(196, 154, 0, 0.7)" />
                          </InputAdornment>
                        ),
                      }}
                      sx={inputSx}
                    />
                  </Box>
                  <Box>
                    <FieldLabel>Last Name</FieldLabel>
                    <TextField
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Doe"
                      fullWidth
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <User size={16} color="rgba(196, 154, 0, 0.7)" />
                          </InputAdornment>
                        ),
                      }}
                      sx={inputSx}
                    />
                  </Box>
                </Box>

                {/* Phone */}
                <Box sx={{ mb: 2.5 }}>
                  <FieldLabel>Phone</FieldLabel>
                  <TextField
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="(555) 123-4567"
                    fullWidth
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIcon size={16} color="rgba(196, 154, 0, 0.7)" />
                        </InputAdornment>
                      ),
                    }}
                    sx={inputSx}
                  />
                </Box>

                {/* Email */}
                <Box sx={{ mb: 2.5 }}>
                  <FieldLabel>Email</FieldLabel>
                  <TextField
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    fullWidth
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Mail size={16} color="rgba(196, 154, 0, 0.7)" />
                        </InputAdornment>
                      ),
                    }}
                    sx={inputSx}
                  />
                </Box>

                {/* Message */}
                <Box sx={{ mb: 3 }}>
                  <FieldLabel>Message</FieldLabel>
                  <TextField
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us about the opportunity you're looking for..."
                    fullWidth
                    multiline
                    minRows={4}
                    required
                    sx={inputSx}
                  />
                </Box>

                {/* Submit */}
                <Button
                  type="submit"
                  fullWidth
                  disabled={submitting}
                  endIcon={<ArrowRight size={18} />}
                  sx={{
                    py: 1.7,
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: '#1a1407',
                    background: goldButtonGrad,
                    borderRadius: 1.5,
                    border: '1px solid rgba(255, 220, 130, 0.6)',
                    boxShadow:
                      '0 12px 28px rgba(196, 154, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      background: goldButtonGrad,
                      transform: 'translateY(-1px)',
                      boxShadow:
                        '0 16px 34px rgba(196, 154, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                    },
                    '&.Mui-disabled': {
                      opacity: 0.65,
                      color: '#1a1407',
                    },
                  }}
                >
                  {submitting ? 'Sending...' : 'Submit Message'}
                </Button>

                {successMessage && (
                  <Typography
                    sx={{
                      mt: 2,
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      color: successMessage.startsWith('Your') ? '#7BD389' : '#FF8A8A',
                      textAlign: 'center',
                    }}
                  >
                    {successMessage}
                  </Typography>
                )}
              </Box>

              {/* Trust strip below form */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                  mt: 3,
                  px: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Eye size={14} color={GOLD_LIGHT} />
                  <Typography sx={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                    73 investors viewed this page today
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ShieldCheck size={14} color={GOLD_LIGHT} />
                  <Typography sx={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                    Trusted by <strong style={{ color: '#fff' }}>5,000+</strong> investors
                  </Typography>
                </Box>
              </Box>

              {/* Account utilities (preserved from original) */}
              <Box sx={{ display: 'flex', gap: 3, mt: 2, px: 1, flexWrap: 'wrap' }}>
                <Box
                  component={RouterLink}
                  to="/reset"
                  sx={{
                    fontSize: '0.78rem',
                    color: 'rgba(229, 199, 107, 0.8)',
                    textDecoration: 'none',
                    letterSpacing: '0.04em',
                    transition: 'color 0.2s ease',
                    '&:hover': { color: GOLD_LIGHT },
                  }}
                >
                  Lost your password?
                </Box>
                <Box
                  component="button"
                  type="button"
                  onClick={() => toast.success('You have successfully unsubscribed')}
                  sx={{
                    fontSize: '0.78rem',
                    color: 'rgba(229, 199, 107, 0.8)',
                    background: 'none',
                    border: 'none',
                    p: 0,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    letterSpacing: '0.04em',
                    transition: 'color 0.2s ease',
                    '&:hover': { color: GOLD_LIGHT },
                  }}
                >
                  Unsubscribe
                </Box>
              </Box>
            </Box>

            {/* RIGHT — Connect, Buy Box, Trust, WhatsApp, Press */}
            <Stack spacing={3.5}>
              {/* Connect Directly */}
              <Box>
                <Typography
                  sx={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontStyle: 'italic',
                    fontWeight: 700,
                    fontSize: { xs: '2rem', md: '2.4rem' },
                    background: goldGradient,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    mb: 1.25,
                    lineHeight: 1.05,
                  }}
                >
                  Connect Directly
                </Typography>
                <Typography
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.92rem',
                    lineHeight: 1.65,
                  }}
                >
                  If you have any questions or would like our opinion on a real estate
                  property, please feel free to reach out. We will be happy to assist you
                  in any way we can — simply send us a message and we will get back to you
                  promptly.
                </Typography>
              </Box>

              {/* BUY BOX MATCHING — gold card */}
              <Box
                sx={{
                  position: 'relative',
                  borderRadius: 3,
                  p: { xs: 2.5, sm: 3 },
                  background: goldCardGrad,
                  color: '#1a1407',
                  boxShadow:
                    '0 22px 55px rgba(196, 154, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
                  overflow: 'hidden',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 'inherit',
                    background:
                      'radial-gradient(circle at 100% 0%, rgba(255, 255, 255, 0.4) 0%, transparent 45%)',
                    pointerEvents: 'none',
                  },
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1.5,
                    mb: 2.25,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: { xs: '1.05rem', md: '1.2rem' },
                      letterSpacing: '0.06em',
                      lineHeight: 1.05,
                      color: '#1a1407',
                    }}
                  >
                    BUY BOX
                    <br />
                    MATCHING
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <BuyBoxIcon Icon={Key} />
                    <BuyBoxIcon Icon={PaintRoller} />
                    <BuyBoxIcon Icon={Wallet} />
                    <BuyBoxIcon Icon={Handshake} />
                  </Box>
                </Box>

                <Button
                  fullWidth
                  endIcon={<ArrowRight size={16} />}
                  sx={{
                    position: 'relative',
                    zIndex: 1,
                    py: 1.3,
                    bgcolor: '#0E0E10',
                    color: GOLD_LIGHT,
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    borderRadius: 1.25,
                    border: '1px solid rgba(255, 220, 130, 0.4)',
                    '&:hover': {
                      bgcolor: '#1A1A1F',
                      color: '#fff',
                    },
                  }}
                >
                  Setup VIP Buy Box
                </Button>
              </Box>

              {/* Trust seals */}
              <Box>
                <Typography
                  sx={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: GOLD_LIGHT,
                    mb: 1.25,
                  }}
                >
                  Verified Trust Seals
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <TrustBadge label="BBB A+" />
                  <TrustBadge label="VERIFIED" />
                  <TrustBadge label="SECURE" />
                  <TrustBadge label="TRUSTPILOT" withStar />
                </Box>
              </Box>

              {/* WhatsApp CTA */}
              <Button
                fullWidth
                href="https://wa.me/12165550100"
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<MessageCircle size={18} />}
                sx={{
                  py: 1.55,
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#1a1407',
                  background: goldButtonGrad,
                  borderRadius: 1.5,
                  border: '1px solid rgba(255, 220, 130, 0.55)',
                  boxShadow:
                    '0 12px 28px rgba(196, 154, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    background: goldButtonGrad,
                    transform: 'translateY(-1px)',
                    boxShadow:
                      '0 16px 34px rgba(196, 154, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                  },
                }}
              >
                Chat With Us On WhatsApp
              </Button>

              {/* Press */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  background:
                    'linear-gradient(135deg, rgba(28, 28, 32, 0.85) 0%, rgba(14, 14, 16, 0.6) 100%)',
                  border: '1px solid rgba(196, 154, 0, 0.22)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: GOLD_LIGHT,
                    mb: 0.75,
                  }}
                >
                  For All Press Inquiries
                </Typography>
                <Typography
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.85rem',
                    mb: 1.25,
                  }}
                >
                  Please contact our media team directly:
                </Typography>
                <Box
                  component="a"
                  href="mailto:sales@dealsoffmarket.com"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    color: '#fff',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    borderBottom: `1px solid ${GOLD}`,
                    pb: 0.25,
                    transition: 'color 0.2s ease',
                    '&:hover': { color: GOLD_LIGHT },
                  }}
                >
                  <Mail size={15} color={GOLD_LIGHT} />
                  sales@dealsoffmarket.com
                </Box>
              </Box>
            </Stack>
          </Box>
        </Container>

        {/* Bottom gold rule before site footer */}
        <Box
          sx={{
            mt: 6,
            mx: 'auto',
            height: 1,
            maxWidth: 1100,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(196, 154, 0, 0.45) 50%, transparent 100%)',
          }}
        />
        <Box sx={{ height: 24 }} />
      </Box>
    </>
  );
};

export default Contact;
