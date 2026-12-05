import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Stack,
} from '@mui/material';
import {
  Key,
  PaintRoller,
  Wallet,
  Handshake,
  ArrowRight,
  CornerDownRight,
} from 'lucide-react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Navbar from '../layouts/Navbar';
import ApiService from '../api/api_service';
import toast from 'react-hot-toast';
import { formatNameField } from '../utils/formatName';

const PAGE_BG = '#F7F3E9';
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

const GREEN_BG = '#7FA876';
const GREEN_DEEP = '#3D5C36';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

// Polished striped metallic gold — 5 stops: dark-light-dark-light-dark
const goldButtonShine = `linear-gradient(
  90deg,
  #6B4F1B 0%,
  #EFD58A 25%,
  #8C6920 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

// Buy Box Matching card — same 5-stop striped metallic
const goldSurface = `linear-gradient(
  90deg,
  #8C6920 0%,
  #EFD58A 25%,
  #B68A37 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const formGradient = `linear-gradient(180deg, ${FORM_DARK_1} 0%, ${FORM_DARK_2} 60%, ${FORM_DARK_3} 100%)`;

const Coin = ({ size = 28, top, left, right, bottom, opacity = 1, rotate = 0 }) => (
  <Box
    aria-hidden
    sx={{
      position: 'absolute',
      top,
      left,
      right,
      bottom,
      width: size,
      height: size,
      borderRadius: '50%',
      transform: `rotate(${rotate}deg)`,
      opacity,
      background:
        'radial-gradient(circle at 30% 30%, #F4DD96 0%, #C9A14E 45%, #7C5A1E 100%)',
      boxShadow:
        'inset 0 1px 0 rgba(255, 255, 255, 0.6), inset 0 -2px 4px rgba(80, 50, 10, 0.4), 0 2px 6px rgba(0, 0, 0, 0.12)',
      pointerEvents: 'none',
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: '12%',
        borderRadius: '50%',
        border: '1px dashed rgba(124, 90, 30, 0.45)',
      },
    }}
  />
);

const FieldLabel = ({ children }) => (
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
  </Typography>
);

const formFieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(255, 255, 255, 0.04)',
    color: '#fff',
    borderRadius: '6px',
    fontSize: '0.95rem',
    transition: 'all 0.25s ease',
    '& fieldset': {
      borderColor: 'rgba(201, 161, 78, 0.32)',
      transition: 'all 0.25s ease',
    },
    '&:hover fieldset': {
      borderColor: 'rgba(232, 199, 122, 0.55)',
    },
    '&.Mui-focused fieldset': {
      borderColor: GOLD_BRIGHT,
      borderWidth: '1.5px',
      boxShadow: '0 0 0 4px rgba(201, 161, 78, 0.14)',
    },
  },
  '& .MuiInputBase-input': { py: 1.4, px: 1.5 },
  '& .MuiInputBase-input::placeholder': {
    color: 'rgba(255, 255, 255, 0.38)',
    opacity: 1,
    fontStyle: 'italic',
  },
};

const Contact = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Contact Us | Deals Off Market';
    const main = document.querySelector('main');
    const prevBg = main?.style.backgroundColor;
    if (main) main.style.backgroundColor = PAGE_BG;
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
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: formatNameField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMessage('');
    try {
      await ApiService.contactUsForm(form);
      setForm({ firstName: '', lastName: '', phone: '', email: '', message: '' });
      setSuccessMessage('Thank you. Your message has been received and our team will be in touch shortly.');
      toast.success('Message sent successfully');
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setSuccessMessage('Something went wrong. Please try again later.');
      toast.error('Could not send message.');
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
          bgcolor: PAGE_BG,
          backgroundImage:
            'radial-gradient(1200px 600px at 100% 0%, rgba(201, 161, 78, 0.06) 0%, transparent 60%)',
          overflow: 'hidden',
        }}
      >
        {/* Decorative gold coins */}
        <Coin size={26} top="120px" right="6%" rotate={-12} opacity={0.85} />
        <Coin size={20} top="170px" right="3%" rotate={18} opacity={0.7} />
        <Coin size={32} top="300px" right="8%" rotate={6} opacity={0.5} />
        <Coin size={18} top="380px" right="2%" rotate={-22} opacity={0.6} />
        <Coin size={24} bottom="40%" right="4%" rotate={14} opacity={0.45} />
        <Coin size={16} bottom="36%" right="9%" rotate={-8} opacity={0.55} />

        <Container
          maxWidth="lg"
          sx={{ position: 'relative', py: { xs: 5, md: 8 } }}
        >
          {/* Hero */}
          <Box sx={{ mb: { xs: 5, md: 6 }, maxWidth: 880 }}>
            <Typography
              component="h1"
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: { xs: '2.8rem', sm: '3.6rem', md: '4.6rem' },
                lineHeight: 1.0,
                background: goldText,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                mb: 2.5,
                letterSpacing: '-0.015em',
              }}
            >
              Contact Us
            </Typography>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.05rem', md: '1.4rem' },
                color: INK_HEADING,
                letterSpacing: '0.01em',
                lineHeight: 1.35,
                mb: 1.5,
                textTransform: 'uppercase',
              }}
            >
              Cleveland's Premier Off-Market Real Estate Investments.
              <br />
              Connect With Us.
            </Typography>
            <Typography
              sx={{
                color: INK_MUTED,
                fontSize: { xs: '0.92rem', md: '1rem' },
                maxWidth: 640,
                lineHeight: 1.7,
              }}
            >
              Our company provides excellent investment opportunities that are not publicly available.
            </Typography>
          </Box>

          {/* Two-column layout */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.35fr 1fr' },
              gap: { xs: 4, md: 6 },
              alignItems: 'start',
            }}
          >
            {/* LEFT — Floating dark form card */}
            <Box>
              <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{
                  position: 'relative',
                  borderRadius: '14px',
                  p: { xs: 3, sm: 4, md: 4.5 },
                  background: formGradient,
                  boxShadow:
                    '0 30px 60px -20px rgba(20, 18, 10, 0.45), 0 12px 30px -10px rgba(20, 18, 10, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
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
                {/* First / Last */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 2.5,
                    mb: 2.25,
                  }}
                >
                  <Box>
                    <FieldLabel>First Name</FieldLabel>
                    <TextField
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="First Name"
                      fullWidth
                      required
                      sx={formFieldSx}
                    />
                  </Box>
                  <Box>
                    <FieldLabel>Last Name</FieldLabel>
                    <TextField
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                      fullWidth
                      required
                      sx={formFieldSx}
                    />
                  </Box>
                </Box>

                <Box sx={{ mb: 2.25 }}>
                  <FieldLabel>Phone</FieldLabel>
                  <TextField
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Phone"
                    fullWidth
                    sx={formFieldSx}
                  />
                </Box>

                <Box sx={{ mb: 2.25 }}>
                  <FieldLabel>Email</FieldLabel>
                  <TextField
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                    fullWidth
                    required
                    sx={formFieldSx}
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <FieldLabel>Message</FieldLabel>
                  <TextField
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Message"
                    fullWidth
                    multiline
                    minRows={4}
                    required
                    sx={formFieldSx}
                  />
                </Box>

                {/* Submit */}
                <Button
                  type="submit"
                  fullWidth
                  disabled={submitting}
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    py: 1.8,
                    fontSize: '1.02rem',
                    fontWeight: 600,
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
                      boxShadow:
                        '0 16px 30px -8px rgba(143, 100, 30, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
                      '&::after': { left: '120%' },
                    },
                    '&.Mui-disabled': {
                      opacity: 0.7,
                      color: '#1B1408',
                    },
                  }}
                >
                  {submitting ? 'Sending...' : 'Submit'}
                </Button>

                {successMessage && (
                  <Typography
                    sx={{
                      mt: 2,
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      color: successMessage.startsWith('Thank') ? '#A8D49A' : '#FF8A8A',
                      textAlign: 'center',
                    }}
                  >
                    {successMessage}
                  </Typography>
                )}
              </Box>

              {/* Account utilities (preserved) */}
              <Box sx={{ display: 'flex', gap: 3, mt: 2.5, px: 0.5, flexWrap: 'wrap' }}>
                <Box
                  component={RouterLink}
                  to="/reset"
                  sx={{
                    fontSize: '0.78rem',
                    color: GOLD,
                    textDecoration: 'none',
                    fontWeight: 500,
                    transition: 'color 0.2s ease',
                    '&:hover': { color: GOLD_DEEP },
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
                    color: GOLD,
                    background: 'none',
                    border: 'none',
                    p: 0,
                    cursor: 'pointer',
                    fontWeight: 500,
                    fontFamily: 'inherit',
                    transition: 'color 0.2s ease',
                    '&:hover': { color: GOLD_DEEP },
                  }}
                >
                  Unsubscribe
                </Box>
              </Box>
            </Box>

            {/* RIGHT column */}
            <Stack spacing={3.5}>
              {/* Connect Directly */}
              <Box>
                <Typography
                  sx={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontStyle: 'italic',
                    fontWeight: 700,
                    fontSize: { xs: '1.85rem', md: '2.15rem' },
                    background: goldText,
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
                    color: INK_BODY,
                    fontSize: '0.92rem',
                    lineHeight: 1.7,
                  }}
                >
                  If you have any questions or would like our opinion on a real estate
                  property, please feel free to reach out. We will be happy to assist
                  you in any way we can — simply send us a message and we will get back
                  to you promptly.
                </Typography>
              </Box>

              {/* BUY BOX MATCHING gold card */}
              <Box
                sx={{
                  position: 'relative',
                  borderRadius: '14px',
                  p: { xs: 2.75, sm: 3.25 },
                  background: goldSurface,
                  boxShadow:
                    '0 18px 40px -14px rgba(140, 100, 30, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 -1px 0 rgba(80, 55, 15, 0.3)',
                  overflow: 'hidden',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 'inherit',
                    background:
                      'radial-gradient(circle at 90% 0%, rgba(255, 255, 255, 0.45) 0%, transparent 50%)',
                    pointerEvents: 'none',
                  },
                }}
              >
                {/* Top row: Title (left) + Big Icons (right) with bigger gaps */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    mb: 2.5,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: { xs: '1.1rem', md: '1.25rem' },
                      letterSpacing: '0.06em',
                      lineHeight: 1.0,
                      color: '#1A1408',
                      textShadow: '0 1px 0 rgba(255, 255, 255, 0.25)',
                      flexShrink: 0,
                    }}
                  >
                    BUY BOX
                    <br />
                    MATCHING
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: { xs: 2, sm: 2.75 },
                      flex: 1,
                      justifyContent: 'flex-end',
                    }}
                  >
                    {[Key, PaintRoller, Wallet, Handshake].map((Icon, i) => (
                      <Box
                        key={i}
                        sx={{
                          color: '#1A1408',
                          filter: 'drop-shadow(0 1px 0 rgba(255,255,255,0.4))',
                          display: 'flex',
                        }}
                      >
                        <Icon size={34} strokeWidth={1.6} />
                      </Box>
                    ))}
                  </Box>
                </Box>

                {/* Bottom row: Arrow on LEFT + smaller pill button */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <Box
                    sx={{
                      color: '#1A1408',
                      opacity: 0.75,
                      filter: 'drop-shadow(0 1px 0 rgba(255,255,255,0.35))',
                      flexShrink: 0,
                    }}
                  >
                    <CornerDownRight size={26} strokeWidth={2} />
                  </Box>
                  <Button
                    onClick={() => navigate('/user/buy-box')}
                    sx={{
                      py: 1.1,
                      px: 3,
                      bgcolor: '#1A1408',
                      color: '#EFD58A',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      letterSpacing: '0.04em',
                      textTransform: 'none',
                      borderRadius: '999px',
                      border: '1px solid rgba(239, 213, 138, 0.25)',
                      boxShadow: '0 4px 10px -2px rgba(20, 14, 5, 0.4)',
                      transition: 'all 0.25s ease',
                      whiteSpace: 'nowrap',
                      '&:hover': {
                        bgcolor: '#2A2010',
                        color: '#FFF',
                        transform: 'translateY(-1px)',
                        boxShadow: '0 6px 14px -2px rgba(20, 14, 5, 0.5)',
                      },
                    }}
                  >
                    Setup VIP Buy Box
                  </Button>
                </Box>
              </Box>

              {/* GREEN press inquiries box */}
              <Box
                sx={{
                  p: 2.75,
                  borderRadius: '12px',
                  background: `linear-gradient(135deg, ${GREEN_BG} 0%, #6B9963 100%)`,
                  color: '#fff',
                  boxShadow:
                    '0 14px 30px -10px rgba(61, 92, 54, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    background:
                      'radial-gradient(circle at 100% 0%, rgba(255, 255, 255, 0.18) 0%, transparent 55%)',
                    pointerEvents: 'none',
                  },
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    mb: 0.5,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  For All Press Inquiries, contact:
                </Typography>
                <Box
                  component="a"
                  href="mailto:sales@dealsoffmarket.com"
                  sx={{
                    display: 'block',
                    color: '#fff',
                    fontSize: '0.92rem',
                    fontWeight: 500,
                    textDecoration: 'underline',
                    textDecorationColor: 'rgba(255, 255, 255, 0.5)',
                    textUnderlineOffset: 3,
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    zIndex: 1,
                    '&:hover': {
                      textDecorationColor: '#fff',
                    },
                  }}
                >
                  sales@dealsoffmarket.com
                </Box>
                <Box
                  component="a"
                  href="tel:+18778367008"
                  sx={{
                    display: 'block',
                    mt: 0.75,
                    color: '#fff',
                    fontSize: '0.92rem',
                    fontWeight: 500,
                    textDecoration: 'underline',
                    textDecorationColor: 'rgba(255, 255, 255, 0.5)',
                    textUnderlineOffset: 3,
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    zIndex: 1,
                    '&:hover': {
                      textDecorationColor: '#fff',
                    },
                  }}
                >
                  +1 877-836-7008
                </Box>
              </Box>
            </Stack>
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default Contact;
