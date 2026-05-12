import React, { useState } from 'react';
import { Box, Typography, TextField } from '@mui/material';
import { isValidPhone, isValidEmail } from '../../utils/contactValidation';

// Phone input only accepts digit-friendly characters so users can't
// paste random text. Digits, spaces, +, (, ), - are permitted; everything
// else is silently stripped on change.
const sanitizePhoneInput = (raw) => String(raw || '').replace(/[^\d\s+()\-]/g, '');

const ContactInfoSection = ({ form, onChange }) => {
  const [touched, setTouched] = useState({ phone: false, email: false });

  const phoneError =
    touched.phone && !isValidPhone(form.phone)
      ? 'Enter a valid phone number (at least 7 digits).'
      : '';
  const emailError =
    touched.email && !isValidEmail(form.email)
      ? 'Enter a valid email address.'
      : '';

  return (
    <Box>
      <Typography fontSize={18} component="h2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Contact Info
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, mb: 4 }}>
        <TextField
          label="Phone No *"
          variant="outlined"
          size="small"
          type="tel"
          value={form.phone}
          onChange={(e) => onChange('phone', sanitizePhoneInput(e.target.value))}
          onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
          error={Boolean(phoneError)}
          helperText={phoneError || ' '}
          placeholder="e.g. +1 555 123 4567"
          sx={{ flex: '1 1 48%' }}
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{
            sx: { fontSize: 13 },
            inputMode: 'tel',
            autoComplete: 'tel',
            maxLength: 20,
          }}
        />
        <TextField
          label="Email *"
          variant="outlined"
          size="small"
          type="email"
          value={form.email}
          onChange={(e) => onChange('email', e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          error={Boolean(emailError)}
          helperText={emailError || ' '}
          placeholder="you@example.com"
          sx={{ flex: '1 1 48%' }}
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{
            sx: { fontSize: 13 },
            inputMode: 'email',
            autoComplete: 'email',
          }}
        />
      </Box>
    </Box>
  );
};

export default ContactInfoSection;
