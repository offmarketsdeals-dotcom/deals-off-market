import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  Link,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import api_service from '../../api/api_service';
import { useApp } from '../../context/AppContext';

const Signup = () => {
  document.title = "Signup";
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { dispatch } = useApp();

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
        if(!formData.name && !formData.email && !formData.password) {
          throw {
            name: 'app',
            message: 'Please fill all the fields',
          };
        }

        await api_service.signup(formData);
        setTimeout(() => {
          navigate('/login');
        }, 2000);
        return {success: true};
      }
      catch(e) {
        setLoading(false);
        throw e;
      }
    }, {
      loading: 'Create your account...',
      success: 'Account created, please login now',
      error: (e) => e.message,
    });
  };

  const onGoogleLoginSuccess = async (credentialResponse) => {
    toast.promise(async () => {
      try {
        const token = credentialResponse.credential;
        const response = await api_service.googleLogin(token);
        setTimeout(() => {
          dispatch({ type: 'SET_USER', payload: response.data.user });
          
          // Check if user has buybox before redirecting
          setTimeout(async () => {
            try {
              const buyboxResponse = await api_service.getMyBoxBuy();
              if (buyboxResponse.data.not_found) {
                toast.error('Please complete your Buy Box preferences so we can match you with the right deals');
                navigate('/user/buy-box');
                // Fallback navigation if React Router navigate doesn't work
                setTimeout(() => {
                  window.location.href = '/user/buy-box';
                }, 1000);
              }
              
            } catch (error) {
              console.error('Error checking buybox:', error);
            }
          }, 1200);
        }, 2000);
        return response;
      } catch (e) {
        throw e;
      }
    }, {
      loading: 'Signing in with Google...',
      error: (e) => e.message,
      success: (s) => s.message,
    });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ maxWidth: { xs: '400px', xl: '500px' }, margin: 'auto' }}>
      <Typography  component="h1" gutterBottom align="left" fontWeight={700} fontSize={{ xs: 25, xl: 30 }}>
        Create an account {/* Changed title */}
      </Typography>
      <Typography variant="body2" color="text.secondary" align="left" sx={{ mb: { xs: 2, xl: 3 }, fontSize: { xs: '0.875rem', xl: '1rem' } }}>
        Sign up to enjoy the feature of Deals Off Market {/* Changed subtitle */}
      </Typography>

      <TextField
        margin="dense" // Reduced margin
        required
        fullWidth
        id="fullName"
        label="Full Name" // Added Full Name field
        name="name"
        autoComplete="name"
        disabled={loading}
        autoFocus
        value={formData.name}
        onChange={handleChange}
        sx={{
           mb:{ xs: 1, xl: 2 },
          '.MuiInputBase-root': {
            height: { xs: '44px', xl: '55px' }, // Responsive height
          },
          '.MuiInputLabel-root': {
            fontSize: { xs: '0.875rem', xl: '1rem' }, // Responsive font size
            transform: { xs: 'translate(14px, 13px) scale(1)', xl: 'translate(14px, 18px) scale(1)' }, // Adjust transform for vertical centering when not shrunk
          },
          '.MuiInputLabel-shrink': {
            transform: { xs: 'translate(14px, -9px) scale(0.75)', xl: 'translate(14px, -12px) scale(0.75)' }, // Default shrink transform (adjust if necessary)
          },
        }}
      />

      <TextField
        margin="dense" // Reduced margin
        required
        fullWidth
        id="email"
        label="Email"
        name="email"
        disabled={loading}
        autoComplete="email"
        value={formData.email}
        onChange={handleChange}
        sx={{
           mb:{ xs: 1, xl: 2 }, // Added bottom margin
          '.MuiInputBase-root': {
            height: { xs: '44px', xl: '55px' }, // Responsive height
          },
          '.MuiInputLabel-root': {
            fontSize: { xs: '0.875rem', xl: '1rem' }, // Responsive font size
            transform: { xs: 'translate(14px, 13px) scale(1)', xl: 'translate(14px, 18px) scale(1)' }, // Adjust transform for vertical centering when not shrunk
          },
          '.MuiInputLabel-shrink': {
            transform: { xs: 'translate(14px, -9px) scale(0.75)', xl: 'translate(14px, -12px) scale(0.75)' }, // Default shrink transform (adjust if necessary)
          },
        }}
      />

      <TextField
        margin="dense"
        required
        fullWidth
        name="password"
        label="Password"
        type={showPassword ? 'text' : 'password'}
        id="password"
        autoComplete="current-password"
        value={formData.password}
        disabled={loading}
        onChange={handleChange}
        sx={{
           mb:{ xs: 1, xl: 2 },
          '.MuiInputBase-root': {
            height: { xs: '44px', xl: '55px' }, // Responsive height
          },
          '.MuiInputLabel-root': {
            fontSize: { xs: '0.875rem', xl: '1rem' }, // Responsive font size
            transform: { xs: 'translate(14px, 13px) scale(1)', xl: 'translate(14px, 18px) scale(1)' }, // Adjust transform for vertical centering when not shrunk
          },
          '.MuiInputLabel-shrink': {
            transform: { xs: 'translate(14px, -9px) scale(0.75)', xl: 'translate(14px, -12px) scale(0.75)' }, // Default shrink transform (adjust if necessary)
          },
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
                size="medium"
              >
                {showPassword ? <VisibilityOff fontSize="medium" /> : <Visibility fontSize="medium" />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      {/* Removed Remember me and Forgot password section */}

      <Button
        type="submit"
        fullWidth
        disabled={loading}
        variant="contained"
        sx={{ mt: { xs: 2, xl: 3 }, mb: { xs: 2, xl: 3 }, bgcolor: '#C49A00', '&:hover': { bgcolor: '#B8860B' }, height: { xs: '45px', xl: '55px' }, color:"#fff", fontSize: { xs: '0.9rem', xl: '1.1rem' } }}
      >
        Sign Up {/* Changed button text */}
      </Button>

      <Box sx={{ textAlign: 'center', mt: { xs: 1, xl: 2 } }}>
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', xl: '1rem' } }}>
          Already have an account?{' '}{/* Changed text */}
          <Link component={RouterLink} to="/login"> {/* Changed route */}
            Sign in {/* Changed text */}
          </Link>
        </Typography>
      </Box>

      {/* Or separator */}
      <Box sx={{ display: 'flex', alignItems: 'center', my: { xs: 2, xl: 3 } }}>
        <Box sx={{ flexGrow: 1, height: '1px', bgcolor: '#ccc' }} />
        <Typography variant="body2" sx={{ mx: 2, fontSize: { xs: '0.875rem', xl: '1rem' } }}>
          Or
        </Typography>
        <Box sx={{ flexGrow: 1, height: '1px', bgcolor: '#ccc' }} />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 1, xl: 2 } }}>
        <GoogleOAuthProvider clientId="851212145505-cuf9u2dvcpme1kgjeqb4bcesu3ffe8vr.apps.googleusercontent.com">
          <GoogleLogin
            onSuccess={onGoogleLoginSuccess}
            onError={() => console.log('Login Failed')}
          />
        </GoogleOAuthProvider>
      </Box>

    
    </Box>
  );
};

export default Signup; 