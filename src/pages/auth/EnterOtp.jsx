import { useState } from 'react';
import { Box, ButtonBase, CircularProgress, IconButton } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import OtpInput from 'react-otp-input';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import toast from 'react-hot-toast';
import api_service from '../../api/api_service';
import { GOLD_ACCENT, GOLD_DEEP, INK, INK_SOFT, ON_DARK, ON_DARK_SOFT, BODY, Field, Heading, cardSx, submitSx } from './authShared';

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

  const handleVerify = (e) => {
    e.preventDefault();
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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Heading eyebrow="ACCOUNT RECOVERY" title="Enter your code">
        If {email || 'that email'} has an account, we sent it a 6-digit code. Check your spam folder too.
      </Heading>

      <Box component="form" onSubmit={handleVerify} noValidate sx={cardSx}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Box component="span" sx={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.2px', lineHeight: '16px' }}>
            Code <Box component="span" sx={{ color: GOLD_ACCENT }}>*</Box>
          </Box>
          <OtpInput
            value={otp}
            onChange={handleOtpChange}
            numInputs={6}
            shouldAutoFocus
            renderInput={(props) => <input {...props} disabled={loading} />}
            containerStyle={{ gap: '8px', width: '100%' }}
            inputStyle={{ flex: 1, width: '100%', minWidth: 0, height: 47, fontFamily: BODY, fontSize: 20, textAlign: 'center', color: ON_DARK, background: '#1E1E22', border: '1px solid #2E2E35', borderRadius: 10 }}
          />
        </Box>

        <Field
          label="New Password" icon={<LockOutlinedIcon />} name="new-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Your new password" value={password} onChange={handlePasswordChange} disabled={loading}
          endAdornment={(
            <IconButton onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} edge="end" size="small" sx={{ color: ON_DARK_SOFT, '&:hover': { color: GOLD_ACCENT } }}>
              {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
            </IconButton>
          )}
        />

        <ButtonBase type="submit" disabled={loading} sx={submitSx}>
          {loading ? <CircularProgress size={18} sx={{ color: INK }} /> : <>Reset Password <ArrowForwardIcon sx={{ fontSize: 17 }} /></>}
        </ButtonBase>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: INK_SOFT }}>
        <Box component={RouterLink} to="/reset" sx={{ color: GOLD_DEEP, fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>Send a new code</Box>
        <Box component={RouterLink} to="/login" sx={{ color: GOLD_DEEP, fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>Back to sign in</Box>
      </Box>
    </Box>
  );
};

export default EnterOtp;
