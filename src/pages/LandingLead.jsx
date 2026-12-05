import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import heroImage from '../assets/herobg.png';
import { useNavigate } from 'react-router-dom';
import siteLogo from '../assets/offmarket-logo.png';
import ApiService from '../api/api_service';
import { useApp } from '../context/AppContext';
import { formatNameField } from '../utils/formatName';

const LandingLead = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [form, setForm] = useState({ fullName: null, email: null, phone: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const {dispatch} = useApp();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: formatNameField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if ((form.phone || '').replace(/\D/g, '').length < 10) {
      setError('Please enter a valid phone number.');
      return;
    }
    setLoading(true);
    try {
      const result = await ApiService.leadSignup({...form, name: form.fullName});
      ApiService.contactUs({
        firstName: form.fullName.split(' ')[0] || '',
        lastName: form.fullName.split(' ')[1] || 'OffMarketDeals',
        email: form.email,
        phone: form.phone,
      });

      //Set user and token
      ApiService.client.setAuthToken(result.data.token);
      dispatch({type: 'SET_USER', payload: result.data.user});
      
      setTimeout(() => {
        navigate('/user/buy-box');
        setTimeout(() => {
          window.location.href = '/user/buy-box';
        }, 1000);
      }, 2000);
      setSuccess(result?.message || 'Submitted successfully.');
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
      setLoading(false);
    } 
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: theme.palette.background.default,
      color: theme.palette.text.primary,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2,
      backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.17), rgba(255, 255, 255, 0.2)), url(${heroImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }}>
      <Box sx={{ width: '100%', maxWidth: 760, bgcolor: theme.palette.background.paper, borderRadius: 2, p: { xs: 3, sm: 5 }, boxShadow: 6, textAlign: 'center' }}>
        <Stack spacing={2} alignItems="center">
          <Box component="img" src={siteLogo} alt="Deals Off Market" sx={{ height: 84, borderRadius: 2, boxShadow: 2 }} />
          <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.text.primary }}>
            Get Exclusive Off-Market Deals Before They Hit the MLS
          </Typography>
          <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
            Join investors getting early access to properties with verified ARV & rent data.
          </Typography>
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
            Trusted by 500+ Cleveland Investors
          </Typography>
          <Stack spacing={1.2} sx={{ mt: 1 }}>
            <Typography variant="body2" color={theme.palette.text.primary}>• Exclusive off-market deals</Typography>
            <Typography variant="body2" color={theme.palette.text.primary}>• Clear ARV and rent comps</Typography>
            <Typography variant="body2" color={theme.palette.text.primary}>• Priority access before MLS</Typography>
          </Stack>
          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: '100%', maxWidth: 520, bgcolor: theme.palette.background.default, borderRadius: 2, p: 3, boxShadow: 1, textAlign: 'left' }}>
          <Stack spacing={2}>
            <TextField name="fullName" label="Full Name" value={form.fullName} onChange={handleChange} fullWidth required size="small" InputLabelProps={{ shrink: true }} />
              <TextField name="email" label="Email" type="email" value={form.email} onChange={handleChange} fullWidth required size="small" InputLabelProps={{ shrink: true }} />
              <TextField name="phone" label="Phone" value={form.phone} onChange={handleChange} fullWidth required size="small" InputLabelProps={{ shrink: true }} />
              {error && <Typography color="error" variant="body2">{error}</Typography>}
              {success && (
                <Typography variant="body2" sx={{ color: theme.palette.success.main }}>
                  {success}
                </Typography>
              )}
              <Button type="submit" variant="contained" color="primary" disabled={loading} sx={{ textTransform: 'none', py: 1.2, fontWeight: 700 }}>
                {loading ? 'Submitting...' : 'Show Me The Deals'}
              </Button>
              <Typography variant="caption" sx={{ color: theme.palette.text.secondary, textAlign: 'center' }}>
                No spam. Unsubscribe anytime.
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};

export default LandingLead;


