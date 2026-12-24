import { useState, useEffect } from 'react';
import { Box, Button, Typography, Link, TextField, InputAdornment, IconButton } from '@mui/material'; // Import Box, Button, Typography, Link, TextField, InputAdornment, IconButton
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import OtpInput from 'react-otp-input'; 
import { Visibility, VisibilityOff } from '@mui/icons-material';
import toast from 'react-hot-toast';
import api_service from '../../api/api_service';

const EnterOtp = () => {
  document.title = "Enter OTP";
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const email = searchParams.get('email');

  const navigate = useNavigate();

  const handleOtpChange = (otpValue) => {
    setOtp(otpValue);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  const handleVerify = () => {
    toast.promise(async () => {
      setLoading(true);
      try {
        if(!otp || !password || !email) {
          throw {
            name: 'app',
            message: 'All fields are required',
          };
        }

        await api_service.confirmOtp({email, otp: String(otp), password});
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
      catch(e) {
        setLoading(false);
        throw e;
      }
    }, {
      loading: 'Verifying OTP...',
      success: 'OTP verified successfully, password reset successfully',
      error: (e) => e.message,
    });
  };

  return (
    <Box sx={{ maxWidth: { xs: '400px', xl: '500px' }, margin: 'auto', py: { xs: 2, xl: 4 } }}>
      <Typography component="h1" gutterBottom align="left" fontWeight={700} fontSize={{ xs: 25, xl: 30 }}>
        Enter Code {/* Title */}
      </Typography>
      <Typography variant="body2" color="text.secondary" align="left" sx={{ mb: { xs: 2, xl: 3 }, fontSize: { xs: '0.875rem', xl: '1rem' } }}>
        Enter the Code sent to your mail. {/* Subtitle */}
      </Typography>

      <Typography  color="text.primary" sx={{ mb: 1, fontWeight: 500,fontSize:12 }}>
        Check your mail and enter PIN
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'left', mb: 2 }}>
        <OtpInput
          value={otp}
          onChange={handleOtpChange}
          numInputs={6}
          renderInput={(props) => <input {...props} disabled={loading} />}
          containerStyle={{
            gap: '8px',
            width: '100%',
            justifyContent: 'space-between'
          }}
          inputStyle={{
            width: '100%',
            height: '50px',
            fontSize: '1.5rem',
            borderRadius: '4px',
            border: '1px solid #D0D5DD',
            textAlign: 'center',
            '&:focus': {
              borderColor: '#B68A37',
              outline: 'none',
            },
          }}
        />
      </Box>
      
      <TextField
        margin="dense"
        required
        fullWidth
        id="new-password"
        label="New Password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="new-password"
        value={password}
        disabled={loading}
        onChange={handlePasswordChange}
        sx={{
          mb: { xs: 1, xl: 2 },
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
                disabled={loading}
              >
                {showPassword ? <VisibilityOff fontSize="medium" /> : <Visibility fontSize="medium" />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      
      <Button
        type="button" // Changed to type button
        fullWidth
        variant="contained"
        disabled={loading}
        onClick={handleVerify}
        sx={{ mt: { xs: 2, xl: 3 }, mb: { xs: 2, xl: 3 }, background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)', '&:hover': { background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)' }, height: { xs: '45px', xl: '55px' }, color:"#161616", fontSize: { xs: '0.9rem', xl: '1.1rem' } }}
      >
        Verify {/* Button text */}
      </Button>

    </Box>
  );
};

export default EnterOtp; // Export component