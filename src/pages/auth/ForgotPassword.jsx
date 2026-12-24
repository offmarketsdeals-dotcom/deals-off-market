import { useState } from 'react';
// Link and other unused components from Login/Signup removed
import {
  Box,
  Button,
  TextField,
  Typography,
  // Removed Link, InputAdornment, IconButton, FormControlLabel, Checkbox
} from '@mui/material';
// Removed Visibility icons
// Removed social icons imports
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import toast from 'react-hot-toast';
import api_service from '../../api/api_service';

const ForgotPassword = () => { // Renamed component
  document.title = "Forgot Password";
  const [formData, setFormData] = useState({
    email: '',
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.promise(async () => {
      setLoading(true);
      try {
        if(!formData.email) {
          throw {
            name: 'app',
            message: 'Email is required',
          };
        }

        await api_service.sendOtp(formData.email);
        setTimeout(() => {
          navigate(`/reset/confirm?email=${encodeURIComponent(formData.email)}`);
        }, 2000);
      } catch(e) {
        setLoading(false);
        throw e;
      }
    }, {
      loading: 'Sending code...',
      success: 'Code sent successfully',
      error: (e) => e.message,
    });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ maxWidth: { xs: '400px', xl: '500px' }, margin: 'auto', py: { xs: 2, xl: 4 } }}>
      <Typography  component="h1" gutterBottom align="left" fontWeight={700} fontSize={{ xs: 25, xl: 30 }}>
        Forget Password? {/* Updated title */}
      </Typography>
      <Typography variant="body2" color="text.secondary" align="left" sx={{ mb: { xs: 2, xl: 3 }, fontSize: { xs: '0.875rem', xl: '1rem' } }}>
        Enter you email to recover your account. {/* Updated subtitle */}
      </Typography>

      <TextField
        margin="dense"
        required
        fullWidth
        id="email"
        disabled={loading}
        label="Email"
        name="email"
        autoComplete="email"
        autoFocus
        value={formData.email}
        onChange={handleChange}
        sx={{
           mb:{ xs: 1, xl: 2 },
          '.MuiInputBase-root': {
            height: { xs: '44px', xl: '55px' },
          },
          '.MuiInputLabel-root': {
            fontSize: { xs: '0.875rem', xl: '1rem' },
            transform: { xs: 'translate(14px, 13px) scale(1)', xl: 'translate(14px, 18px) scale(1)' },
          },
          '.MuiInputLabel-shrink': {
            transform: { xs: 'translate(14px, -9px) scale(0.75)', xl: 'translate(14px, -12px) scale(0.75)' },
          },
        }}
      />

      {/* Removed Password field, Remember me, Forgot password link, Or separator, Social icons, and Signup link */}

      <Button
        type="submit"
        fullWidth
        disabled={loading}
        variant="contained"
        sx={{ mt: { xs: 2, xl: 3 }, mb: { xs: 2, xl: 3 }, background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', '&:hover': { background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)' }, height: { xs: '45px', xl: '55px' }, color:"#161616", fontSize: { xs: '0.9rem', xl: '1.1rem' } }}
      >
        Send Code {/* Updated button text */}
      </Button>

    </Box>
  );
};

export default ForgotPassword; // Export component
