import { useState } from 'react';
import { Box, ButtonBase, CircularProgress } from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api_service from '../../api/api_service';
import { GOLD_DEEP, INK, INK_SOFT, Field, Heading, cardSx, submitSx } from './authShared';

const ForgotPassword = () => {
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
      success: 'If that email has an account, a code is on its way.',
      error: (e) => e.message,
    });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Heading eyebrow="ACCOUNT RECOVERY" title="Forgot your password?">Enter your email and we will send you a reset code.</Heading>

      <Box component="form" onSubmit={handleSubmit} noValidate sx={cardSx}>
        <Field label="Email" icon={<MailOutlineIcon />} name="email" type="email" autoComplete="email" autoFocus placeholder="you@domain.com" value={formData.email} onChange={handleChange} disabled={loading} />
        <ButtonBase type="submit" disabled={loading} sx={submitSx}>
          {loading ? <CircularProgress size={18} sx={{ color: INK }} /> : <>Send Code <ArrowForwardIcon sx={{ fontSize: 17 }} /></>}
        </ButtonBase>
      </Box>

      <Box sx={{ textAlign: 'center', fontSize: 13, color: INK_SOFT }}>
        Remembered it?{' '}
        <Box component={RouterLink} to="/login" sx={{ color: GOLD_DEEP, fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>Back to sign in</Box>
      </Box>
    </Box>
  );
};

export default ForgotPassword;
