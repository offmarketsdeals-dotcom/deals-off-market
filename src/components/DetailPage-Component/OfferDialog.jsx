import React, { useState } from 'react';
import {
  Dialog,
  Box,
  Typography,
  TextField,
  Button,
  Slide,
  IconButton,
  Stack,
} from '@mui/material';
import { X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ApiService from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { formatNameField } from '../../utils/formatName';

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

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const formFieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(255, 255, 255, 0.04)',
    color: '#fff',
    borderRadius: '6px',
    fontSize: '0.95rem',
    transition: 'all 0.25s ease',
    // Default: subtle, almost invisible border (only shows up on hover/focus)
    '& fieldset': {
      borderColor: 'rgba(255, 255, 255, 0.08)',
      borderWidth: '1px',
      transition: 'all 0.25s ease',
    },
    '&:hover fieldset': {
      borderColor: 'rgba(239, 213, 138, 0.4)',
    },
    // Focus state per client feedback: thin (1px) gold border that ONLY
    // appears when the user clicks/focuses the field.
    '&.Mui-focused fieldset': {
      borderColor: GOLD_BRIGHT,
      borderWidth: '1px',
      boxShadow: '0 0 0 3px rgba(201, 161, 78, 0.18)',
    },
  },
  '& .MuiInputBase-input': { py: 1.4, px: 1.5 },
  '& .MuiInputBase-input::placeholder': {
    color: 'rgba(255, 255, 255, 0.38)',
    opacity: 1,
    fontStyle: 'italic',
  },
};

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

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const OfferDialog = ({ open, onClose, property }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useApp();

  const [form, setForm] = useState({
    firstName: '',
    phone: '',
    email: '',
    message: '',
    agree: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : formatNameField(name, value),
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'First name required';
    if (!form.phone.trim()) next.phone = 'Phone required';
    if (!form.email.trim()) next.email = 'Email required';
    if (!form.message.trim()) next.message = 'Message required';
    if (!form.agree) next.agree = 'You must agree to terms';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Sign in to send an offer');
      onClose?.();
      navigate('/login');
      return;
    }
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      const chatRes = await ApiService.getChatId(property.user._id, property._id);
      const chatId = chatRes.data;
      if (!chatId) throw new Error('Failed to create chat');

      const formattedMessage =
        `Offer Inquiry\n` +
        `Name: ${form.firstName}\n` +
        `Phone: ${form.phone}\n` +
        `Email: ${form.email}\n\n` +
        `Message:\n${form.message}`;

      await ApiService.sendMessage(chatId, formattedMessage, Date.now().toString());

      // Save to submitted offers locally for Buyer Profile
      try {
        const raw = localStorage.getItem('om_submitted_offers');
        let offers = [];
        try { offers = JSON.parse(raw) || []; } catch (_) {}
        offers.unshift({
          propertyId: property._id,
          propertyTitle: property.title || property.address || 'Off-Market Property',
          propertyAddress: property.address,
          propertyPrice: property.price,
          propertyImage: property.images?.[0] || property.image || '',
          message: form.message,
          submittedAt: new Date().toISOString()
        });
        localStorage.setItem('om_submitted_offers', JSON.stringify(offers));
      } catch (err) {
        console.error('Failed to save offer locally', err);
      }

      toast.success('Offer sent — chat opened');
      setForm({ firstName: '', phone: '', email: '', message: '', agree: false });
      onClose?.();
      navigate(`/user/inbox?chatId=${chatId}`);
    } catch (err) {
      toast.error('Could not send offer: ' + (err?.message || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: 'transparent',
          boxShadow: 'none',
          overflowX: 'hidden',
          overflowY: 'auto',
          m: { xs: 1, sm: 2 },
          width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 32px)' },
          maxHeight: { xs: 'calc(100vh - 16px)', sm: 'calc(100vh - 32px)' },
          '@supports (height: 100dvh)': {
            maxHeight: { xs: 'calc(100dvh - 16px)', sm: 'calc(100dvh - 32px)' },
          },
          WebkitOverflowScrolling: 'touch',
          overscrollBehavior: 'contain',
        },
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          position: 'relative',
          borderRadius: '14px',
          p: { xs: 2.5, sm: 4 },
          background: formGradient,
          boxShadow:
            '0 30px 60px -20px rgba(20, 18, 10, 0.55), 0 12px 30px -10px rgba(20, 18, 10, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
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
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            color: 'rgba(240, 233, 214, 0.55)',
            '&:hover': { color: GOLD_HIGHLIGHT, bgcolor: 'rgba(239, 213, 138, 0.06)' },
          }}
        >
          <X size={20} strokeWidth={1.8} />
        </IconButton>

        <Box sx={{ mb: 3, position: 'relative', zIndex: 1 }}>
          <Typography
            sx={{
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: { xs: '1.8rem', sm: '2.1rem' },
              lineHeight: 1.05,
              background: goldText,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              mb: 0.75,
            }}
          >
            Submit Your Offer
          </Typography>
          <Typography
            sx={{
              color: 'rgba(240, 233, 214, 0.6)',
              fontSize: '0.9rem',
            }}
          >
            We'll connect you directly with the seller. Most replies arrive within hours.
          </Typography>
        </Box>

        <Stack spacing={{ xs: 1.75, sm: 2.25 }} sx={{ position: 'relative', zIndex: 1 }}>
          <Box>
            <FieldLabel>Your Name</FieldLabel>
            <TextField
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="Full name"
              fullWidth
              sx={formFieldSx}
              error={!!errors.firstName}
              helperText={errors.firstName}
              FormHelperTextProps={{ sx: { color: '#FF8A8A', ml: 0 } }}
            />
          </Box>
          <Box>
            <FieldLabel>Phone</FieldLabel>
            <TextField
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone number"
              fullWidth
              sx={formFieldSx}
              error={!!errors.phone}
              helperText={errors.phone}
              FormHelperTextProps={{ sx: { color: '#FF8A8A', ml: 0 } }}
            />
          </Box>
          <Box>
            <FieldLabel>Email</FieldLabel>
            <TextField
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="email@example.com"
              fullWidth
              sx={formFieldSx}
              error={!!errors.email}
              helperText={errors.email}
              FormHelperTextProps={{ sx: { color: '#FF8A8A', ml: 0 } }}
            />
          </Box>
          <Box>
            <FieldLabel>Your Offer / Message</FieldLabel>
            <TextField
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Offer amount, terms, questions..."
              fullWidth
              multiline
              minRows={3}
              sx={formFieldSx}
              error={!!errors.message}
              helperText={errors.message}
              FormHelperTextProps={{ sx: { color: '#FF8A8A', ml: 0 } }}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
            <Box
              component="input"
              name="agree"
              type="checkbox"
              checked={form.agree}
              onChange={handleChange}
              sx={{
                width: 18,
                height: 18,
                mt: 0.25,
                accentColor: GOLD_BRIGHT,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{
                fontSize: '0.8rem',
                color: 'rgba(240, 233, 214, 0.6)',
                lineHeight: 1.55,
              }}
            >
              I agree to be contacted by the seller about this property. Message and data rates may apply.
            </Typography>
          </Box>
          {errors.agree && (
            <Typography sx={{ color: '#FF8A8A', fontSize: '0.78rem' }}>{errors.agree}</Typography>
          )}

          <Button
            type="submit"
            fullWidth
            disabled={submitting}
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
            {submitting ? 'Sending...' : 'Send Offer & Open Chat'}
          </Button>
        </Stack>
      </Box>
    </Dialog>
  );
};

export default OfferDialog;
