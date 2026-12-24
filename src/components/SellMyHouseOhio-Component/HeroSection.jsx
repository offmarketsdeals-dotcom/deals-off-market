import React, { useState } from 'react';
import { cleanPhone } from '../../utils/contactValidation';
import {
  Box,
  Container,
  Typography,
  Button,
  Stack,
  TextField,
  Select,
  MenuItem,
  FormControl,
  CircularProgress,
} from '@mui/material';
import { ShieldCheck, Clock, Star, TrendingUp, DollarSign, Lock } from 'lucide-react';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import toast from 'react-hot-toast';
import heroVideo from '../../assets/offmarket-video.mp4';
import ApiService from '../../api/api_service';

// Premium black + gold palette (matches /contact, the approved reference).
// Single restrained accent — no rainbow — for a clean, professional look.
const GOLD = '#3A7D44';
const GOLD_LIGHT = '#A9CBAE';
const GOLD_DEEP = '#2C5E34';
const INK = '#161616';

// Same Google Places setup as the main lead form, so the hero address field
// gets identical autocomplete behaviour.
const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const labelSx = { mb: 0.75, fontWeight: 700, color: INK, fontSize: '0.8rem' };
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    backgroundColor: '#fff',
    '& fieldset': { borderColor: 'rgba(58,125,68,0.35)' },
    '&:hover fieldset': { borderColor: 'rgba(58,125,68,0.6)' },
    '&.Mui-focused fieldset': {
      borderColor: '#3A7D44',
      borderWidth: '1.5px',
      boxShadow: '0 0 0 4px rgba(58,125,68,0.15)',
    },
  },
};

const HeroSection = () => {
  const [form, setForm] = useState({
    propertyAddress: '',
    propertyType: '',
    fullName: '',
    phone: '',
    email: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [autocomplete, setAutocomplete] = useState(null);

  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: GOOGLE_API_KEY, libraries });

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      handleChange('propertyAddress', place.formatted_address || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { propertyAddress, propertyType, fullName, phone, email } = form;

    if (!propertyAddress.trim() || !propertyType || !fullName.trim() || !phone.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid phone number.');
      return;
    }

    const [firstName, ...rest] = fullName.trim().split(' ');
    const payload = {
      firstName: firstName || '',
      lastName: rest.join(' '),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      propertyType,
      propertyAddress: propertyAddress.trim(),
      propertySize: '',
      propertyCondition: '',
      currentOccupancy: '',
      knownIssues: 'None',
      additionalDetails: '',
      askingPrice: '',
      desiredTimeframe: '',
    };

    try {
      setSubmitting(true);
      await ApiService.sellerLead(payload);
      toast.success('✅ Request submitted! We will be in touch shortly.');
      setForm({ propertyAddress: '', propertyType: '', fullName: '', phone: '', email: '' });
    } catch (error) {
      console.error('Hero lead submission error:', error);
      toast.error('❌ Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const AddressField = (
    <TextField
      fullWidth
      size="small"
      placeholder="Enter your property address"
      value={form.propertyAddress}
      onChange={(e) => handleChange('propertyAddress', e.target.value)}
      sx={fieldSx}
    />
  );

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: { xs: 'auto', md: '100vh' },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#070707',
        pt: { xs: 13, md: 10 },
        pb: { xs: 8, md: 10 },
      }}
    >
      {/* Background video — plays under the headline (client request) */}
      <Box sx={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden' }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
      </Box>

      {/* Lighter, brighter readability wash over the video (client: "make it brighter")
          — keeps the gold glow but lets far more of the footage show through. */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background: `
            radial-gradient(900px 560px at 78% 16%, rgba(58,125,68,0.20) 0%, transparent 62%),
            radial-gradient(820px 560px at 16% 88%, rgba(58,125,68,0.14) 0%, transparent 62%),
            linear-gradient(180deg, rgba(7,7,7,0.55) 0%, rgba(7,7,7,0.40) 42%, rgba(7,7,7,0.72) 100%)
          `,
        }}
      />

      {/* Subtle gold vignette — quiet depth, no floating colour orbs */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background:
            'radial-gradient(1100px 600px at 50% 0%, rgba(58,125,68,0.10) 0%, transparent 60%)',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' },
            gap: { xs: 5, md: 6 },
            alignItems: 'center',
          }}
        >
          {/* LEFT — headline + trust + stats */}
          <Stack spacing={3.5} alignItems="flex-start" textAlign="left">
            {/* Eyebrow badge */}
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 2.5,
                py: 1,
                borderRadius: '999px',
                border: `1px solid ${GOLD}55`,
                backgroundColor: 'rgba(58,125,68,0.08)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Star size={16} color={GOLD_LIGHT} fill={GOLD_LIGHT} />
              <Typography
                sx={{
                  color: 'rgba(255,255,255,0.9)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}
              >
                Sell Off-Market — Direct to Buyers
              </Typography>
            </Box>

            {/* Main heading */}
            <Typography
              variant="h1"
              sx={{
                // 100% same as the homepage hero heading (Sora 800,
                // letter-spacing -0.035em, line-height 1.04). Client request.
                color: '#fff',
                fontWeight: 800,
                fontSize: { xs: '2.4rem', sm: '3rem', md: '3.4rem', lg: '3.9rem' },
                lineHeight: 1.04,
                letterSpacing: '-0.035em',
                fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              }}
            >
              Sell Your Ohio Property
              <Box
                component="span"
                sx={{
                  display: 'block',
                  // Match the homepage hero heading font (Sora) — no Playfair.
                  fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                  fontWeight: 800,
                  letterSpacing: '-0.035em',
                  background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 45%, ${GOLD_DEEP} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                in 72 Hours
              </Box>
            </Typography>

            {/* Subheading */}
            <Typography
              sx={{
                color: 'rgba(255, 255, 255, 0.78)',
                fontSize: { xs: '1rem', md: '1.15rem' },
                maxWidth: 520,
                lineHeight: 1.6,
              }}
            >
              No agents. No fees. No hassle. Get a fair cash offer directly from our
              investment fund.
            </Typography>

            {/* Trust badges — one quiet gold treatment */}
            <Stack direction="row" flexWrap="wrap" gap={1.5}>
              {[
                { icon: ShieldCheck, text: 'Licensed & Insured' },
                { icon: Clock, text: '72 Hour Guarantee' },
                { icon: Star, text: 'A+ BBB Rating' },
              ].map((badge, i) => (
                <Box
                  key={i}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 2,
                    py: 1,
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(58,125,68,0.28)',
                  }}
                >
                  <badge.icon size={18} color={GOLD_LIGHT} />
                  <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', fontWeight: 600 }}>
                    {badge.text}
                  </Typography>
                </Box>
              ))}
            </Stack>

            {/* Stats row — uniform gold cards */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: { xs: 1.5, md: 2 },
                mt: 1,
                width: '100%',
                maxWidth: 520,
              }}
            >
              {[
                { value: '250+', label: 'Properties Purchased' },
                { value: '$50M+', label: 'Investment Capital' },
                { value: '98%', label: 'Seller Satisfaction' },
              ].map((stat, i) => (
                <Box
                  key={i}
                  sx={{
                    textAlign: 'center',
                    p: { xs: 1.5, md: 2 },
                    borderRadius: '16px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(58,125,68,0.22)',
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.3s ease',
                    '&:hover': { transform: 'translateY(-4px)', borderColor: `${GOLD}66`, boxShadow: `0 14px 30px rgba(58,125,68,0.18)` },
                  }}
                >
                  <Typography
                    sx={{
                      background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 100%)`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      fontWeight: 800,
                      fontSize: { xs: '1.4rem', md: '2rem' },
                      fontFamily: '"Sora", sans-serif',
                      lineHeight: 1.1,
                    }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: { xs: '0.64rem', md: '0.76rem' }, mt: 0.5 }}>
                    {stat.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Stack>

          {/* RIGHT — "Get Your Cash Offer" form card */}
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              width: '100%',
              backgroundColor: '#fff',
              borderRadius: '20px',
              p: { xs: 3, md: 3.5 },
              border: `1px solid ${GOLD}3D`,
              boxShadow: '0 30px 80px -24px rgba(0,0,0,0.7)',
            }}
          >
            <Typography sx={{ fontFamily: '"Sora", sans-serif', fontWeight: 800, color: INK, fontSize: '1.5rem' }}>
              Get Your Cash Offer
            </Typography>
            <Typography sx={{ color: '#6F6B62', fontSize: '0.88rem', mt: 0.75, mb: 2.5, lineHeight: 1.5 }}>
              Fill out the form and receive offers from our network of cash buyers.
            </Typography>

            <Stack spacing={2}>
              <Box>
                <Typography sx={labelSx}>Property Address *</Typography>
                {isLoaded ? (
                  <Autocomplete onLoad={(ac) => setAutocomplete(ac)} onPlaceChanged={onPlaceChanged}>
                    {AddressField}
                  </Autocomplete>
                ) : (
                  AddressField
                )}
              </Box>

              <Box>
                <Typography sx={labelSx}>Property Type *</Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={form.propertyType}
                    displayEmpty
                    onChange={(e) => handleChange('propertyType', e.target.value)}
                    renderValue={(v) =>
                      v ? v : <span style={{ color: '#9A958C' }}>Select property type</span>
                    }
                    sx={fieldSx}
                  >
                    <MenuItem value="Single Family Home">Single Family Home</MenuItem>
                    <MenuItem value="Condo">Condo</MenuItem>
                    <MenuItem value="Townhouse">Townhouse</MenuItem>
                    <MenuItem value="Multi-Family">Multi-Family</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Typography sx={labelSx}>Name *</Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Your full name"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  sx={fieldSx}
                />
              </Box>

              <Box>
                <Typography sx={labelSx}>Phone *</Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Your phone number"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', cleanPhone(e.target.value))}
                  sx={fieldSx}
                />
              </Box>

              <Box>
                <Typography sx={labelSx}>Email</Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="email"
                  placeholder="Your email address"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  sx={fieldSx}
                />
              </Box>

              <Button
                type="submit"
                disabled={submitting}
                fullWidth
                sx={{
                  mt: 0.5,
                  background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
                  color: '#161616',
                  fontWeight: 800,
                  fontSize: '1rem',
                  py: 1.5,
                  borderRadius: '10px',
                  textTransform: 'none',
                  boxShadow: '0 12px 30px -10px rgba(44,94,52,0.55)',
                  '&:hover': { backgroundColor: GOLD_DEEP, transform: 'translateY(-2px)' },
                  '&.Mui-disabled': { opacity: 0.7, color: '#fff' },
                }}
              >
                {submitting ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Get My Cash Offer'}
              </Button>

              <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.75}>
                <Lock size={13} color={GOLD_DEEP} />
                <Typography sx={{ color: '#8A857B', fontSize: '0.76rem' }}>
                  Your information is 100% secure and confidential.
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;
