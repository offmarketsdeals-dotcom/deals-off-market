import React, { useState, useEffect } from 'react';
import { cleanPhone } from '../../utils/contactValidation';
import {
  Box,
  Typography,
  TextField,
  Button,
  Chip,
  IconButton,
  CircularProgress,
  Collapse,
  Switch,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquare,
  Bell,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import BuyBoxMatchesCard from '../../components/BuyBoxMatchesCard';
import RecommendedDeals from '../../components/RecommendedDeals';

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';
const GREEN_DEEP = '#0A3E1C';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine = `linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)`;
const goldSurface = `linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)`;

const GOOGLE_API_KEY = 'AIzaSyCkIXrDkjM4CXGPTzOqG6NK_omT2htLMxM';
const libraries = ['places'];

const inputSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: '#fff',
    borderRadius: '10px',
    fontSize: '0.95rem',
    '& fieldset': { borderColor: 'rgba(182, 138, 55, 0.22)' },
    '&:hover fieldset': { borderColor: 'rgba(182, 138, 55, 0.4)' },
    '&.Mui-focused fieldset': {
      borderColor: GOLD_BRIGHT,
      borderWidth: '1.5px',
      boxShadow: '0 0 0 4px rgba(201, 161, 78, 0.12)',
    },
  },
  '& .MuiInputBase-input': { py: 1.3, px: 1.75 },
};

const SectionLabel = ({ children, hint }) => (
  <Box sx={{ mb: 1.5 }}>
    <Typography
      sx={{
        fontSize: '0.78rem',
        fontWeight: 700,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: GOLD_DEEP,
      }}
    >
      {children}
    </Typography>
    {hint && (
      <Typography sx={{ fontSize: '0.82rem', color: INK_MUTED, mt: 0.4 }}>
        {hint}
      </Typography>
    )}
  </Box>
);

const Pill = ({ active, onClick, children, fullWidth }) => (
  <Box
    onClick={onClick}
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      px: 2.25,
      py: 1.05,
      borderRadius: '999px',
      fontSize: '0.88rem',
      fontWeight: active ? 800 : 600,
      cursor: 'pointer',
      letterSpacing: active ? '0.02em' : 'normal',
      // Active = filled gold gradient w/ dark text + lift shadow.
      // Inactive = white pill with gold border + soft hover lift.
      // Gives the chip a clearly tactile, "alive" feel.
      background: active
        ? 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)'
        : '#fff',
      color: active ? '#1B1408' : INK_BODY,
      border: active
        ? '1px solid rgba(255, 235, 165, 0.55)'
        : '1px solid rgba(182, 138, 55, 0.22)',
      boxShadow: active
        ? '0 8px 18px -6px rgba(143, 100, 30, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.5)'
        : '0 1px 0 rgba(123, 90, 31, 0.04)',
      transform: active ? 'translateY(-1px)' : 'translateY(0)',
      transition: 'all 0.2s ease',
      userSelect: 'none',
      flex: fullWidth ? 1 : 'none',
      minWidth: 56,
      '&:hover': active
        ? {
            transform: 'translateY(-2px)',
            boxShadow:
              '0 12px 22px -6px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
          }
        : {
            color: GOLD_DEEP,
            borderColor: 'rgba(182, 138, 55, 0.5)',
            bgcolor: 'rgba(182, 138, 55, 0.06)',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 10px -4px rgba(123, 90, 31, 0.18)',
          },
      '&:active': {
        transform: 'translateY(0)',
      },
    }}
  >
    {children}
  </Box>
);

const Card = ({ children }) => (
  <Box
    sx={{
      bgcolor: 'rgba(255, 255, 255, 0.85)',
      backdropFilter: 'blur(6px)',
      border: '1px solid rgba(182, 138, 55, 0.2)',
      borderRadius: '14px',
      p: { xs: 2.5, md: 3.5 },
      boxShadow:
        '0 6px 18px -8px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
      mb: 3,
    }}
  >
    {children}
  </Box>
);

const formatLocation = (location) => {
  const { city, state, country } = location.address || {};
  if (city && state) return `${city}, ${state}`;
  if (state && country) return `${state}, ${country}`;
  if (country) return country;
  return 'Unknown location';
};

const BuyBox = ({ publicMode = false }) => {
  const queryClient = useQueryClient();
  const { user, dispatch } = useApp();
  const navigate = useNavigate();

  // After a successful save we show a brief thank-you screen, then send the
  // user to the deals page (per client direction).
  const [saved, setSaved] = useState(false);

  // Public (guest) mode: the shareable Buy Box link. Guest fills the form,
  // then we collect name/email/phone in a dialog and auto-register them.
  const [contactOpen, setContactOpen] = useState(false);
  const [contact, setContact] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [publicSubmitting, setPublicSubmitting] = useState(false);

  // Core state
  const [locations, setLocations] = useState([]);
  const [newLocationInput, setNewLocationInput] = useState('');
  const [autocomplete, setAutocomplete] = useState(null);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    propertyType: [],
    beds: '',
    baths: '',
    minSquareFeet: '',
    maxSquareFeet: '',
    minYearBuilt: '',
    maxYearBuilt: '',
    status: '',
  });
  const [notif, setNotif] = useState({
    email: true,
    sms: false,
    frequency: 'instant',
  });
  const [advancedOpen, setAdvancedOpen] = useState(false);
  // Saving a Buy Box never undoes an unsubscribe; the person has to ask for it.
  const [resubscribe, setResubscribe] = useState(false);
  const unsubscribed = !publicMode && Boolean(user?.alertsUnsubscribedAt);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_API_KEY,
    libraries,
  });

  // Fetch property types
  const { data: typesData } = useQuery({
    queryKey: ['property-types'],
    queryFn: () => ApiService.getAllHomeTypes(),
  });
  const propertyTypes = typesData?.data || [];

  // Fetch existing buy box
  const { data: buyBoxData, isLoading: isLoadingBuyBox } = useQuery({
    queryKey: ['my-buybox'],
    queryFn: () => ApiService.getMyBoxBuy(),
    retry: false,
    // Guests (public link) aren't authenticated — don't hit the protected
    // endpoint; they start with an empty form.
    enabled: !publicMode,
  });

  const saveBuyBoxMutation = useMutation({
    mutationFn: (payload) => ApiService.saveMyBoxBuy(payload),
    onSuccess: (_res, payload) => {
      queryClient.invalidateQueries({ queryKey: ['my-buybox'] });
      queryClient.invalidateQueries({ queryKey: ['buybox-matches'] });
      // Keep the session user in sync so gates/cards stop saying "no buy box".
      if (user && payload.resubscribeAlerts) {
        dispatch({ type: 'SET_USER', payload: { ...user, buyBoxCompleted: true, dealAlertsEnabled: true, alertsUnsubscribedAt: undefined } });
      } else if (user && !user.buyBoxCompleted) {
        dispatch({ type: 'SET_USER', payload: { ...user, buyBoxCompleted: true, dealAlertsEnabled: !user.alertsUnsubscribedAt } });
      }
      // Show the thank-you screen, then take the user to the deals page.
      setSaved(true);
      setTimeout(() => navigate('/search'), 2200);
    },
    onError: (error) => {
      toast.error(error?.message || 'Failed to save Buy Box');
    },
  });

  // Hydrate from existing data
  useEffect(() => {
    if (buyBoxData?.data && !buyBoxData.data.not_found) {
      const d = buyBoxData.data;
      setFilters({
        minPrice: d.minPrice || '',
        maxPrice: d.maxPrice || '',
        propertyType: Array.isArray(d.propertyType)
          ? d.propertyType
          : d.propertyType
          ? [d.propertyType]
          : [],
        beds: d.beds ? `${d.beds}` : '',
        baths: d.bath ? `${d.bath}` : '',
        minSquareFeet: d.minSqFeet || '',
        maxSquareFeet: d.maxSqFeet || '',
        minYearBuilt: d.minYear || '',
        maxYearBuilt: d.maxYear || '',
        status: d.status || '',
      });
      setLocations(d.locations || []);
      if (d.notificationPrefs) {
        setNotif({
          email: d.notificationPrefs.email ?? true,
          sms: d.notificationPrefs.sms ?? false,
          frequency: d.notificationPrefs.frequency || 'instant',
        });
      }
    }
  }, [buyBoxData]);

  // Deep-link from dashboard "Create Buy Box" → /user/buy-box#buybox-criteria
  useEffect(() => {
    if (publicMode || isLoadingBuyBox || saved) return;
    if (window.location.hash !== '#buybox-criteria') return;
    const timer = window.setTimeout(() => {
      document
        .getElementById('buybox-criteria')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [publicMode, isLoadingBuyBox, saved]);

  // Handlers
  const onPlaceChanged = () => {
    if (!autocomplete) return;
    const place = autocomplete.getPlace();
    const components = place.address_components || [];
    const city =
      components.find((c) => c.types.includes('locality'))?.long_name ||
      components.find((c) => c.types.includes('administrative_area_level_2'))
        ?.long_name ||
      '';
    const country =
      components.find((c) => c.types.includes('country'))?.long_name || '';
    const state =
      components.find((c) => c.types.includes('administrative_area_level_1'))
        ?.long_name || '';
    const loc = place.geometry?.location;

    if (loc) {
      const newLoc = {
        type: 'Point',
        coordinates: [loc.lng(), loc.lat()],
        address: { city, country, state },
      };
      setLocations((prev) => [...prev, newLoc]);
      toast.success('Location added');
    }
    setNewLocationInput('');
  };

  const removeLocation = (index) =>
    setLocations((prev) => prev.filter((_, i) => i !== index));

  const updateField = (k, v) => setFilters((f) => ({ ...f, [k]: v }));

  const togglePropertyType = (typeName) => {
    setFilters((f) => ({
      ...f,
      propertyType: f.propertyType.includes(typeName)
        ? f.propertyType.filter((t) => t !== typeName)
        : [...f.propertyType, typeName],
    }));
  };

  const buildBuyboxPayload = () => {
    const payload = {
      locations,
      minPrice: filters.minPrice ? parseInt(filters.minPrice) : undefined,
      maxPrice: filters.maxPrice ? parseInt(filters.maxPrice) : undefined,
      propertyType: filters.propertyType.length ? filters.propertyType : [],
      beds: filters.beds ? parseInt(filters.beds) : undefined,
      bath: filters.baths ? parseInt(filters.baths) : undefined,
      minSqFeet: filters.minSquareFeet
        ? parseInt(filters.minSquareFeet)
        : undefined,
      maxSqFeet: filters.maxSquareFeet
        ? parseInt(filters.maxSquareFeet)
        : undefined,
      minYear: filters.minYearBuilt ? parseInt(filters.minYearBuilt) : undefined,
      maxYear: filters.maxYearBuilt ? parseInt(filters.maxYearBuilt) : undefined,
      status: filters.status || undefined,
      notificationPrefs: {
        email: notif.email,
        sms: notif.sms,
        frequency: notif.frequency,
      },
    };
    Object.keys(payload).forEach((k) => {
      if (payload[k] === undefined) delete payload[k];
    });
    return payload;
  };

  const handleSave = async () => {
    // Public link + guest: collect contact details first, then register.
    if (publicMode) {
      setContactOpen(true);
      return;
    }
    try {
      const payload = buildBuyboxPayload();
      if (unsubscribed && resubscribe) {
        payload.resubscribeAlerts = true;
        payload.notificationPrefs.email = true;
      }
      await saveBuyBoxMutation.mutateAsync(payload);
    } catch (err) {
      console.error('Save error:', err);
    }
  };

  // Guest submit: send buy box + contact details → backend auto-creates the
  // account, emails login details, saves the buy box, returns a JWT so we
  // log them straight in. Then the same thank-you → deals flow.
  const handlePublicSubmit = async () => {
    if (!contact.firstName || !contact.email || !contact.phone) {
      toast.error('Please add your name, email and phone.');
      return;
    }
    if ((contact.phone || '').replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid phone number.');
      return;
    }
    setPublicSubmitting(true);
    try {
      const res = await ApiService.savePublicBuyBox({
        buybox: buildBuyboxPayload(),
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
        phone: contact.phone,
      });
      if (res?.data?.token) {
        ApiService.client.setAuthToken(res.data.token);
      }
      if (res?.data?.user) {
        dispatch({ type: 'SET_USER', payload: res.data.user });
      }
      setContactOpen(false);
      setSaved(true);
      setTimeout(() => navigate('/search'), 2500);
    } catch (err) {
      const text =
        err?.message ||
        (err?.statusCode === 409
          ? "You're already a member — please log in."
          : 'Submission failed. Please try again.');
      toast.error(text);
    } finally {
      setPublicSubmitting(false);
    }
  };

  if (saved) {
    return (
      <Box
        sx={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          bgcolor: PAGE_BG,
        }}
      >
        <Box
          sx={{
            textAlign: 'center',
            maxWidth: 480,
            width: '100%',
            p: { xs: 4, md: 5 },
            borderRadius: '20px',
            bgcolor: '#fff',
            border: '1px solid rgba(182, 138, 55, 0.25)',
            boxShadow: '0 30px 60px -25px rgba(20, 18, 10, 0.28)',
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              mx: 'auto',
              mb: 2.5,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: `linear-gradient(135deg, ${GREEN_DEEP} 0%, #13662F 100%)`,
              boxShadow: '0 10px 24px -8px rgba(10, 62, 28, 0.5)',
            }}
          >
            <CheckCircle2 size={38} strokeWidth={2.2} color={GOLD_HIGHLIGHT} />
          </Box>
          <Typography
            sx={{
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              fontWeight: 800,
              fontSize: { xs: '1.5rem', md: '1.8rem' },
              color: INK_HEADING,
              mb: 1,
            }}
          >
            Thank you! Your Buy Box is set.
          </Typography>
          <Typography sx={{ fontSize: '0.98rem', color: INK_MUTED, lineHeight: 1.6, mb: 3 }}>
            We'll match off-market deals to your criteria and send them your way.
            Taking you to the deals now…
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <CircularProgress size={18} thickness={5} sx={{ color: GOLD }} />
            <Button
              onClick={() => navigate('/search')}
              sx={{ textTransform: 'none', fontWeight: 700, color: GOLD_DEEP }}
            >
              Go to deals now
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  if (!publicMode && isLoadingBuyBox) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 400,
        }}
      >
        <CircularProgress sx={{ color: GOLD }} />
      </Box>
    );
  }

  const userFirstName = user?.firstName || (user?.name || '').split(' ')[0] || '';

  return (
    <Box sx={{ width: '100%', maxWidth: 920, mx: 'auto' }}>
      {/* Hero header */}
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Typography
          sx={{
            fontSize: { xs: '0.74rem', md: '0.82rem' },
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: GOLD,
            mb: 1.25,
          }}
        >
          {userFirstName ? `Welcome, ${userFirstName}` : 'VIP Buyer Setup'}
        </Typography>
        <Typography
          component="h1"
          sx={{
            fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
            fontWeight: 800,
            fontSize: { xs: '2.1rem', sm: '2.6rem', md: '3.1rem' },
            lineHeight: 1.05,
            color: INK_HEADING,
            mb: 1.5,
            letterSpacing: '-0.02em',
          }}
        >
          Get Deals That Match
          <Box component="span" sx={{ display: 'block', mt: 0.4 }}>
            <Box
              component="span"
              sx={{
                position: 'relative',
                display: 'inline-block',
                background: goldText,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontStyle: 'italic',
                pr: 0.5,
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  right: 6,
                  bottom: -4,
                  height: 4,
                  borderRadius: 2,
                  background:
                    'linear-gradient(90deg, transparent 0%, #B68A37 20%, #EFD58A 50%, #B68A37 80%, transparent 100%)',
                  opacity: 0.85,
                },
              }}
            >
              Exactly
            </Box>{' '}
            <Box component="span" sx={{ color: INK_HEADING }}>
              What You're Buying
            </Box>
          </Box>
        </Typography>
        <Typography
          sx={{
            color: INK_HEADING,
            fontSize: { xs: '0.97rem', md: '1.05rem' },
            fontWeight: 500,
            lineHeight: 1.65,
            maxWidth: 620,
          }}
        >
          Off-market deals will be sent to you instantly — before they hit the
          market.
        </Typography>
      </Box>

      {!publicMode && <BuyBoxMatchesCard sx={{ mb: { xs: 2.5, md: 3.5 } }} />}

      {/* LOCATIONS */}
      <Card id="buybox-criteria">
        <SectionLabel hint="Where are you actively buying? Add as many cities or markets as you want.">
          Location
        </SectionLabel>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: '#fff',
            borderRadius: '10px',
            border: '1px solid rgba(182, 138, 55, 0.22)',
            px: 2,
            py: 0.5,
            height: 48,
          }}
        >
          <Box sx={{ color: GOLD_DEEP, display: 'flex', flexShrink: 0 }}>
            <MapPin size={16} strokeWidth={2.2} />
          </Box>
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              '& > div, & > div > div': {
                width: '100%',
                display: 'flex',
                alignItems: 'center',
              },
            }}
          >
            {isLoaded ? (
              <Autocomplete
                onLoad={(ac) => setAutocomplete(ac)}
                onPlaceChanged={onPlaceChanged}
              >
                <Box
                  component="input"
                  type="text"
                  placeholder="State, county, or city..."
                  value={newLocationInput}
                  onChange={(e) => setNewLocationInput(e.target.value)}
                  sx={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    bgcolor: 'transparent',
                    fontSize: '0.95rem',
                    fontWeight: 500,
                    color: INK_HEADING,
                    fontFamily: 'inherit',
                    '&::placeholder': { color: INK_MUTED, fontWeight: 400 },
                  }}
                />
              </Autocomplete>
            ) : (
              <Box
                component="input"
                type="text"
                placeholder="State, county, or city..."
                value={newLocationInput}
                onChange={(e) => setNewLocationInput(e.target.value)}
                sx={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  bgcolor: 'transparent',
                  fontSize: '0.95rem',
                  fontFamily: 'inherit',
                  '&::placeholder': { color: INK_MUTED, fontWeight: 400 },
                }}
              />
            )}
          </Box>
          <IconButton size="small" sx={{ color: GOLD_DEEP }}>
            <Search size={16} strokeWidth={2.2} />
          </IconButton>
        </Box>

        {locations.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
            {locations.map((loc, i) => (
              <Chip
                key={i}
                label={formatLocation(loc)}
                onDelete={() => removeLocation(i)}
                deleteIcon={<X size={14} strokeWidth={2.4} />}
                sx={{
                  bgcolor: 'rgba(182, 138, 55, 0.08)',
                  color: GOLD_DEEP,
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  border: '1px solid rgba(182, 138, 55, 0.25)',
                  '& .MuiChip-deleteIcon': {
                    color: GOLD_DEEP,
                    '&:hover': { color: '#B23A3A' },
                  },
                }}
              />
            ))}
          </Box>
        )}
      </Card>

      {/* PRICE + TYPE + BEDS — core */}
      <Card>
        <SectionLabel hint="The basics — set your price ceiling and the homes you want.">
          Price · Type · Beds
        </SectionLabel>

        {/* Price */}
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: INK_HEADING,
              mb: 1,
            }}
          >
            Price range
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <TextField
              size="small"
              placeholder="Min $"
              type="number"
              value={filters.minPrice}
              onChange={(e) => updateField('minPrice', e.target.value)}
              sx={inputSx}
              fullWidth
            />
            <Typography sx={{ color: INK_MUTED, fontSize: '0.9rem' }}>—</Typography>
            <TextField
              size="small"
              placeholder="Max $"
              type="number"
              value={filters.maxPrice}
              onChange={(e) => updateField('maxPrice', e.target.value)}
              sx={inputSx}
              fullWidth
            />
          </Box>
        </Box>

        {/* Property Type */}
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: INK_HEADING,
              mb: 1,
            }}
          >
            Property type{' '}
            <Box component="span" sx={{ color: INK_MUTED, fontWeight: 400 }}>
              (multi-select)
            </Box>
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {propertyTypes.length === 0 ? (
              <Typography sx={{ color: INK_MUTED, fontSize: '0.85rem' }}>
                Loading types…
              </Typography>
            ) : (
              propertyTypes.map((t) => (
                <Pill
                  key={t._id}
                  active={filters.propertyType.includes(t.name)}
                  onClick={() => togglePropertyType(t.name)}
                >
                  {t.name}
                </Pill>
              ))
            )}
          </Box>
        </Box>

        {/* Beds */}
        <Box>
          <Typography
            sx={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: INK_HEADING,
              mb: 1,
            }}
          >
            Beds (minimum)
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.85, flexWrap: 'wrap' }}>
            {['', '1', '2', '3', '4', '5', '6'].map((b) => (
              <Pill
                key={b || 'any'}
                active={String(filters.beds) === String(b)}
                onClick={() => updateField('beds', b)}
              >
                {b === '' ? 'Any' : `${b}+`}
              </Pill>
            ))}
          </Box>
        </Box>
      </Card>

      {/* ADVANCED — collapsible */}
      <Card>
        <Box
          onClick={() => setAdvancedOpen((v) => !v)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            color: INK_HEADING,
            transition: 'color 0.2s ease',
            '&:hover': { color: GOLD_DEEP },
          }}
        >
          <Box>
            <Typography
              sx={{
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: GOLD_DEEP,
                mb: 0.4,
              }}
            >
              Advanced Filters
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: INK_MUTED }}>
              Optional — fine-tune deals further (size, year, status, baths).
            </Typography>
          </Box>
          <Box sx={{ color: GOLD_DEEP, display: 'flex' }}>
            {advancedOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </Box>
        </Box>

        <Collapse in={advancedOpen} timeout={250} unmountOnExit>
          <Box sx={{ mt: 3 }}>
            {/* Baths */}
            <Box sx={{ mb: 3 }}>
              <Typography
                sx={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: INK_HEADING,
                  mb: 1,
                }}
              >
                Baths (minimum)
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.85, flexWrap: 'wrap' }}>
                {['', '1', '2', '3', '4', '5', '6'].map((b) => (
                  <Pill
                    key={b || 'any'}
                    active={String(filters.baths) === String(b)}
                    onClick={() => updateField('baths', b)}
                  >
                    {b === '' ? 'Any' : `${b}+`}
                  </Pill>
                ))}
              </Box>
            </Box>

            {/* Square feet */}
            <Box sx={{ mb: 3 }}>
              <Typography
                sx={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: INK_HEADING,
                  mb: 1,
                }}
              >
                Square feet
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr',
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <TextField
                  size="small"
                  placeholder="Min"
                  type="number"
                  value={filters.minSquareFeet}
                  onChange={(e) => updateField('minSquareFeet', e.target.value)}
                  sx={inputSx}
                  fullWidth
                />
                <Typography sx={{ color: INK_MUTED, fontSize: '0.9rem' }}>—</Typography>
                <TextField
                  size="small"
                  placeholder="Max"
                  type="number"
                  value={filters.maxSquareFeet}
                  onChange={(e) => updateField('maxSquareFeet', e.target.value)}
                  sx={inputSx}
                  fullWidth
                />
              </Box>
            </Box>

            {/* Year built */}
            <Box sx={{ mb: 3 }}>
              <Typography
                sx={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: INK_HEADING,
                  mb: 1,
                }}
              >
                Year built
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr',
                  alignItems: 'center',
                  gap: 1.5,
                }}
              >
                <TextField
                  size="small"
                  placeholder="From"
                  type="number"
                  value={filters.minYearBuilt}
                  onChange={(e) => updateField('minYearBuilt', e.target.value)}
                  sx={inputSx}
                  fullWidth
                />
                <Typography sx={{ color: INK_MUTED, fontSize: '0.9rem' }}>—</Typography>
                <TextField
                  size="small"
                  placeholder="To"
                  type="number"
                  value={filters.maxYearBuilt}
                  onChange={(e) => updateField('maxYearBuilt', e.target.value)}
                  sx={inputSx}
                  fullWidth
                />
              </Box>
            </Box>

            {/* Status */}
            <Box>
              <Typography
                sx={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: INK_HEADING,
                  mb: 1,
                }}
              >
                Tenancy status
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.85, flexWrap: 'wrap' }}>
                {['', 'Vacant', 'Occupied', 'Section 8', 'Either'].map((s) => (
                  <Pill
                    key={s || 'any'}
                    active={(filters.status || '') === s}
                    onClick={() => updateField('status', s)}
                  >
                    {s === '' ? 'Any' : s}
                  </Pill>
                ))}
              </Box>
            </Box>
          </Box>
        </Collapse>
      </Card>

      {/* NOTIFICATION PREFERENCES */}
      <Card>
        <SectionLabel hint="Decide how and how often we send you matching deals.">
          Notification Preferences
        </SectionLabel>

        <Stack spacing={2}>
          {/* Email */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              p: 2,
              borderRadius: '12px',
              bgcolor: '#fff',
              border: '1px solid rgba(182, 138, 55, 0.18)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: 'rgba(182, 138, 55, 0.1)',
                  border: '1px solid rgba(182, 138, 55, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: GOLD_DEEP,
                  flexShrink: 0,
                }}
              >
                <Mail size={18} strokeWidth={2} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: INK_HEADING }}>
                  Email alerts
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>
                  Recommended — most reliable channel.
                </Typography>
              </Box>
            </Box>
            <Switch
              // Unsubscribed means off, until they ask for the emails again.
              checked={unsubscribed ? resubscribe : notif.email}
              onChange={(e) => {
                const on = e.target.checked;
                if (unsubscribed) setResubscribe(on);
                setNotif((n) => ({ ...n, email: on }));
              }}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': {
                  color: GOLD_BRIGHT,
                  '&:hover': { bgcolor: 'rgba(217, 180, 95, 0.08)' },
                  '& + .MuiSwitch-track': { bgcolor: GOLD_BRIGHT },
                },
              }}
            />
          </Box>

          {unsubscribed && (
            <Box role="status" sx={{ p: 1.75, borderRadius: '12px', bgcolor: '#FFF7E6', border: `1px solid ${GOLD}` }}>
              <Typography sx={{ fontSize: '0.86rem', color: INK_HEADING, fontWeight: 700, mb: 0.25 }}>
                You unsubscribed from property alert emails
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>
                Saving your Buy Box will not turn them back on unless you tick this box.
              </Typography>
              <Box component="label" sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, cursor: 'pointer', fontSize: '0.86rem', color: INK_HEADING, fontWeight: 600 }}>
                <input type="checkbox" checked={resubscribe} onChange={(e) => setResubscribe(e.target.checked)} style={{ width: 17, height: 17, accentColor: '#8C6920', flexShrink: 0 }} />
                Turn property alert emails back on when I save
              </Box>
            </Box>
          )}

          {/* SMS */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              p: 2,
              borderRadius: '12px',
              bgcolor: '#fff',
              border: '1px solid rgba(182, 138, 55, 0.18)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: 'rgba(182, 138, 55, 0.1)',
                  border: '1px solid rgba(182, 138, 55, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: GOLD_DEEP,
                  flexShrink: 0,
                }}
              >
                <MessageSquare size={18} strokeWidth={2} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: INK_HEADING }}>
                    SMS alerts
                  </Typography>
                  <Box
                    sx={{
                      px: 0.85,
                      py: 0.15,
                      borderRadius: '999px',
                      background: goldSurface,
                      color: '#1A1408',
                      fontSize: '0.6rem',
                      fontWeight: 800,
                      letterSpacing: '0.1em',
                      textShadow: '0 1px 0 rgba(255,255,255,0.25)',
                    }}
                  >
                    VIP
                  </Box>
                </Box>
                <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>
                  Get text notifications the moment a matching deal lists.
                </Typography>
              </Box>
            </Box>
            <Switch
              checked={notif.sms}
              onChange={(e) => setNotif((n) => ({ ...n, sms: e.target.checked }))}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': {
                  color: GOLD_BRIGHT,
                  '&:hover': { bgcolor: 'rgba(217, 180, 95, 0.08)' },
                  '& + .MuiSwitch-track': { bgcolor: GOLD_BRIGHT },
                },
              }}
            />
          </Box>

          {/* SMS opt-in disclosure — REQUIRED by Twilio A2P 10DLC for
              the Brand/Campaign approval. Text is verbatim what the
              client confirmed needs to appear next to the SMS opt-in.
              Do not paraphrase — Twilio reviewers check for the exact
              consent language, STOP/HELP keywords, and the "consent is
              not a condition of purchase" line. */}
          <Box
            sx={{
              p: 1.75,
              borderRadius: '12px',
              bgcolor: 'rgba(182, 138, 55, 0.05)',
              border: '1px dashed rgba(182, 138, 55, 0.35)',
            }}
          >
            <Typography
              sx={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: GOLD_DEEP,
                mb: 0.75,
              }}
            >
              SMS Consent
            </Typography>
            <Typography
              sx={{
                fontSize: '0.78rem',
                color: INK_MUTED,
                lineHeight: 1.6,
              }}
            >
              By enabling SMS alerts above, I agree to receive SMS text messages
              from Deals Off Market about off-market property deals that match my
              Buy Box. Message frequency may vary. Message and data rates may apply.
              Reply <strong>STOP</strong> to opt out at any time and{' '}
              <strong>HELP</strong> for assistance. Consent is not a condition of
              purchase.
            </Typography>
          </Box>

          {/* Frequency */}
          <Box
            sx={{
              p: 2,
              borderRadius: '12px',
              bgcolor: '#fff',
              border: '1px solid rgba(182, 138, 55, 0.18)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: 'rgba(182, 138, 55, 0.1)',
                  border: '1px solid rgba(182, 138, 55, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: GOLD_DEEP,
                  flexShrink: 0,
                }}
              >
                <Bell size={18} strokeWidth={2} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: INK_HEADING }}>
                  Frequency
                </Typography>
                <Typography sx={{ fontSize: '0.8rem', color: INK_MUTED }}>
                  How often we deliver matching deals.
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {[
                { v: 'instant', l: 'Instant' },
                { v: 'daily', l: 'Daily Digest' },
                { v: 'weekly', l: 'Weekly Summary' },
              ].map((opt) => (
                <Pill
                  key={opt.v}
                  active={notif.frequency === opt.v}
                  onClick={() => setNotif((n) => ({ ...n, frequency: opt.v }))}
                  fullWidth
                >
                  {opt.l}
                </Pill>
              ))}
            </Box>
          </Box>
        </Stack>
      </Card>

      {/* Save CTA + Trust lines */}
      <Box sx={{ mt: 4, mb: 2 }}>
        <Button
          fullWidth
          onClick={handleSave}
          disabled={saveBuyBoxMutation.isPending || publicSubmitting}
          endIcon={<ArrowRight size={18} strokeWidth={2.2} />}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            py: 2,
            fontSize: '1.05rem',
            fontWeight: 700,
            letterSpacing: '0.05em',
            textTransform: 'none',
            color: '#1B1408',
            background: goldButtonShine,
            borderRadius: '10px',
            border: '1px solid rgba(255, 235, 165, 0.55)',
            boxShadow:
              '0 16px 32px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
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
              '&::after': { left: '120%' },
            },
            '&.Mui-disabled': { opacity: 0.7, color: '#1B1408' },
          }}
        >
          {saveBuyBoxMutation.isPending || publicSubmitting ? 'Saving...' : 'Get My Deals Now'}
        </Button>

        <Stack
          spacing={0.75}
          sx={{
            mt: 2.5,
            color: INK_MUTED,
            fontSize: '0.82rem',
            textAlign: 'center',
          }}
        >
          <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
            <Sparkles size={14} color={GOLD} strokeWidth={2.2} />
            <Typography sx={{ fontSize: 'inherit' }}>
              Most deals are sold within <strong>24–48 hours</strong>.
            </Typography>
          </Box>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
            <CheckCircle2 size={14} color={GREEN_DEEP} strokeWidth={2.2} />
            <Typography sx={{ fontSize: 'inherit' }}>
              We only send deals that match your criteria — no spam.
            </Typography>
          </Box>
        </Stack>
      </Box>

      {/* Recommended deals matched to saved Buy Box */}
      {!publicMode && (
        <RecommendedDeals sx={{ mt: { xs: 4, md: 5 }, mb: 2 }} limit={6} />
      )}

      {/* Public link (guest): collect contact details, then auto-register */}
      <Dialog
        open={contactOpen}
        onClose={() => !publicSubmitting && setContactOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}
      >
        <DialogTitle
          sx={{
            fontFamily: '"Sora", "Inter", sans-serif',
            fontWeight: 800,
            color: INK_HEADING,
            pb: 0.5,
          }}
        >
          Almost there — where should we send your deals?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.85rem', color: INK_MUTED, mb: 2 }}>
            We'll create your account and email your login details.
          </Typography>
          <Stack spacing={1.75}>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <TextField
                label="First name"
                fullWidth
                size="small"
                value={contact.firstName}
                onChange={(e) => setContact((c) => ({ ...c, firstName: e.target.value }))}
              />
              <TextField
                label="Last name"
                fullWidth
                size="small"
                value={contact.lastName}
                onChange={(e) => setContact((c) => ({ ...c, lastName: e.target.value }))}
              />
            </Box>
            <TextField
              label="Email"
              type="email"
              fullWidth
              size="small"
              value={contact.email}
              onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
            />
            <TextField
              label="Phone"
              type="tel"
              fullWidth
              size="small"
              value={contact.phone}
              onChange={(e) => setContact((c) => ({ ...c, phone: cleanPhone(e.target.value) }))}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setContactOpen(false)}
            disabled={publicSubmitting}
            sx={{ textTransform: 'none', color: INK_MUTED }}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePublicSubmit}
            disabled={publicSubmitting}
            variant="contained"
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              color: '#1B1408',
              background: goldButtonShine,
              '&:hover': { background: goldButtonShine },
              '&.Mui-disabled': { opacity: 0.7, color: '#1B1408' },
            }}
          >
            {publicSubmitting ? 'Submitting…' : 'Create my account & save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BuyBox;
