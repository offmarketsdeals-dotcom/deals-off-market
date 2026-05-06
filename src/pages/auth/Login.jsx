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
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import facebookIcon from '../../assets/facebook.svg';
import mailIcon from '../../assets/mail.svg';
import toast from 'react-hot-toast';
import api_service from '../../api/api_service';
import { useApp } from '../../context/AppContext';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

const Login = () => {

  document.title = "Login";

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const {dispatch} = useApp();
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
        if(!formData.email || !formData.password) {
          throw {
            name: 'app',
            message: 'Please fill all the details',
          }
        }

        const result = await api_service.login(formData);
        setTimeout(() => {
          dispatch({type: 'SET_USER', payload: result.data.user});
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

        return result;
      }
      catch(e) {
        setLoading(false);
        throw e;
      }
    }, {
      loading: 'Signing In...',
      error: (e) => e.message,
      success: (s) => s.message,
    });
  };

  const onGoogleLoginSuccess = async (credentialResponse) => {
    toast.promise(async () => {
      try {
        const token = credentialResponse.credential;
        const response = await api_service.googleLogin(token);
        setTimeout(() => {
          dispatch({ type: 'SET_USER', payload: response.data.user });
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
    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ maxWidth: { xs: '380px', xl: '500px' }, margin: 'auto' }}>
      <Typography  component="h1" gutterBottom align="left" fontWeight={700} fontSize={{ xs: 25, xl: 40 }}>
        Login
      </Typography>
      <Typography variant="body2" color="text.secondary" align="left" sx={{ mb: { xs: 2, xl: 3 }, fontSize: { xs: '0.875rem', xl: '1.1rem' } }}>
        Please login to continue to your account.
      </Typography>

      <TextField
        margin="dense"
        required
        fullWidth
        id="email"
        label="Email"
        name="email"
        disabled={loading}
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

      <TextField
        margin="dense"
        required
        disabled={loading}
        fullWidth
        name="password"
        label="Password"
        type={showPassword ? 'text' : 'password'}
        id="password"
        autoComplete="current-password"
        value={formData.password}
        onChange={handleChange}
        sx={{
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

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: { xs: 1, xl: 2 } }}>
        <FormControlLabel
          control={<Checkbox value="remember" color="primary" size="medium" />}
          label={<Typography variant="body1" sx={{ fontSize: { xs: '0.875rem', xl: '1rem' } }}>Remember me</Typography>}
        />
        <Link component={RouterLink} to="/reset" variant="body2" sx={{ fontSize: { xs: '0.875rem', xl: '1rem' } }}>
          Forgot Password?
        </Link>
      </Box>

      <Button
        type="submit"
        disabled={loading}
        fullWidth
        variant="contained"
        sx={{ mt: { xs: 2, xl: 3 }, mb: { xs: 2, xl: 3 }, bgcolor: '#C49A00', '&:hover': { bgcolor: '#B8860B' }, height: { xs: '45px', xl: '55px' }, color:"#fff", fontSize: { xs: '0.9rem', xl: '1.1rem' } }}
      >
        Login
      </Button>
      <Box sx={{ textAlign: 'center', mt: { xs: 1, xl: 2 } }}>
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.875rem', xl: '1rem' } }}>
          Need an account?{' '}
          <Link component={RouterLink} to="/signup">
            Create one
          </Link>
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', my: { xs: 2, xl: 3 } }}>
        <Box sx={{ flexGrow: 1, height: '1px', bgcolor: '#ccc' }} />
        <Typography variant="body2" sx={{ mx: 2, fontSize: { xs: '0.875rem', xl: '1rem' } }}>
          Or
        </Typography>
        <Box sx={{ flexGrow: 1, height: '1px', bgcolor: '#ccc' }} />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 1, xl: 2 } }}>
        {/* <IconButton sx={{ border: '1px solid grey.400', borderRadius: '4px', padding: { xs: '6px', xl: '10px' } }}>
          <Box sx={{ 
            width: { xs: '16px', sm: '18px', md: '20px', lg: '24px', xl: '30px' },
            height: { xs: '16px', sm: '18px', md: '20px', lg: '24px', xl: '30px' }
          }}>
            <img 
              src={facebookIcon} 
              alt="Facebook" 
              style={{ width: '100%', height: '100%' }} 
            />
          </Box>
        </IconButton>
        <IconButton sx={{ border: '1px solid grey.400', borderRadius: '4px', padding: { xs: '6px', xl: '10px' } }}>
          <Box sx={{ 
            width: { xs: '16px', sm: '18px', md: '20px', lg: '24px', xl: '30px' },
            height: { xs: '16px', sm: '18px', md: '20px', lg: '24px', xl: '30px' }
          }}>
            <img 
              src={mailIcon} 
              alt="Email" 
              style={{ width: '100%', height: '100%' }} 
            />
          </Box>
        </IconButton> */}
        <GoogleOAuthProvider clientId="851212145505-cuf9u2dvcpme1kgjeqb4bcesu3ffe8vr.apps.googleusercontent.com">
            <GoogleLogin
              onSuccess={onGoogleLoginSuccess}
              onError={() => console.log("Login Failed")}
            />
        </GoogleOAuthProvider>
      </Box>

    
    </Box>
  );
};

export default Login; 