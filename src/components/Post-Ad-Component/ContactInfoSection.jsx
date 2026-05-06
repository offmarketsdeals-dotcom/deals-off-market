import React from 'react';
import { Box, Typography, TextField, Button } from '@mui/material';

const ContactInfoSection = ({ form, onChange }) => {
  return (
    <Box>
      <Typography fontSize={18} component="h2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
        Contact Info
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, mb: 4 }}>
        <TextField
          label="Phone No"
          variant="outlined"
          size="small"
          value={form.phone}
          onChange={e => onChange('phone', e.target.value)}
          sx={{ flex: '1 1 48%' }}
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{ sx: { fontSize: 13 } }}
        />
        <TextField
          label="Email"
          variant="outlined"
          size="small"
          value={form.email}
          onChange={e => onChange('email', e.target.value)}
          sx={{ flex: '1 1 48%' }}
          InputLabelProps={{ sx: { fontSize: 13 } }}
          inputProps={{ sx: { fontSize: 13 } }}
        />
      </Box>

      {/* The submit button will be in the parent form */}
    </Box>
  );
};

export default ContactInfoSection; 