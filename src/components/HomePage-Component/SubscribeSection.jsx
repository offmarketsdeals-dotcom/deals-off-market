import { Box, Container, Typography, TextField, Button, InputAdornment, Stack, Snackbar, Alert } from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PhoneIcon from '@mui/icons-material/Phone';
import ExpertCard from './ExpertCard';
import ApiService from '../../api/api_service';
import { useState } from 'react';

const SubscribeSection = () => {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await ApiService.contactUs(form);
      setMessage({ type: 'success', text: 'Thank you for subscribing! We will contact you soon.' });
      setForm({ firstName: '', lastName: '', email: '', phone: '' });
      setOpenSnackbar(true);
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Submission failed. Please try again.' });
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpenSnackbar(false);
  };

  return (
    <Box id="subscribe" sx={{ py: 6, bgcolor: '#fff' }}>
      <Container maxWidth={false} sx={{ maxWidth: { xs: '100%', sm: '600px', md: '900px', lg: '1200px', xl: '1600px' }, mb: 15 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700, color: '#333' }}>
            Get First Access To Off-Market Investment Deals
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Subscribe To Receive Exclusive, Below-Market Listings Directly To Your Inbox.
          </Typography>
        </Box>

        {message?.type === 'success' ? (
          <Box sx={{
            background: '#d4f8d4',
            borderRadius: 2,
            p: 3,
            fontStyle: 'italic',
            color: '#333',
            border: '1px solid #b2e6b2',
            mb: 8,
            fontSize: '1.2rem',
            textAlign: 'left',
            maxWidth: 700,
            mx: 'auto',
          }}>
            Thank you for signing up! You're now on our exclusive list to receive the latest property listings. Keep an eye on your inbox for updates!
          </Box>
        ) : (
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              alignItems: 'center',
              mb: 8, // Add margin bottom to separate from the next section
            }}
            noValidate
            autoComplete="off"
          >
            <Box sx={{ width: '100%', maxWidth: 800 }}>
              <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Name *</Typography>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, width: '100%' }}>
                <TextField
                  label="First name"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  variant="outlined"
                  
                  fullWidth
                  required
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#e0e0e0' }, '& fieldset': { border: 'none' } }}
                />
                <TextField
                  label="Last name"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  variant="outlined"
                  fullWidth
                  required
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#e0e0e0' }, '& fieldset': { border: 'none' } }}
                />
              </Box>
            </Box>

            {/* Phone Number Field */}
            <Box sx={{ width: '100%', maxWidth: 800 }}>
              <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Phone Number *</Typography>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, width: '100%' }}>
                <TextField
                  placeholder="Enter your phone number..."
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  variant="outlined"
                  fullWidth
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon color="action" />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: '8px', bgcolor: '#e0e0e0' }
                  }}
                  sx={{ '& fieldset': { border: 'none' } }}
                  type="tel"
                />
              </Box>
            </Box>

            <Box sx={{ width: '100%', maxWidth: 800 }}>
              <Typography variant="body2" fontWeight="bold" sx={{ mb: 1 }}>Email *</Typography>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, width: '100%' }}>
                <TextField
                  placeholder="Enter your email address..."
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  variant="outlined"
                  fullWidth
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailOutlineIcon color="action" />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: '8px', bgcolor: '#e0e0e0' }
                  }}
                  sx={{ '& fieldset': { border: 'none' } }}
                />
                <Button
                  variant="contained"
                  type="submit"
                  disabled={loading}
                  sx={{
                    bgcolor: '#C49A00',
                    color: '#fff',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    px: 4,
                    flexShrink: 0,
                    height: 56,
                    '&:hover': { bgcolor: '#a17d00' }
                  }}
                >
                  {loading ? 'Submitting...' : 'Submit'}
                </Button>
              </Box>
            </Box>
          </Box>
        )}
      {/* {message && (
        <Box sx={{ textAlign: 'center', mt: 2 }}>
          <Typography color={message.type === 'success' ? 'green' : 'error'}>
            {message.text}
          </Typography>
        </Box>
      )} */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        {message && (
          <Alert onClose={handleSnackbarClose} severity={message.type} sx={{ width: '100%',mt:14 }}>
            {message.text}
          </Alert>
        )}
      </Snackbar>
      {/* Need Help? Talk To Our Expert Section */}
      <ExpertCard />
      </Container>
    </Box>
  );
};

export default SubscribeSection; 