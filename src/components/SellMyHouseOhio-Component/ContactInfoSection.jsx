import React from 'react';
import { Box, Typography } from '@mui/material';
import { Phone, Email } from '@mui/icons-material';

const ContactInfoSection = () => {
  return (
    <Box sx={{ bgcolor: 'background.paper', p: 3, borderRadius: 2, boxShadow: 2 }}>
      <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
        Ready to Get Started?
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Fill out the form to get your free, no-obligation cash offer. 
        We'll contact you within 24 hours to discuss your property.
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Email sx={{ color: 'primary.main', mr: 1, fontSize: 20 }} />
        <Typography variant="body2">sales@dealsoffmarket.com</Typography>
      </Box>
    </Box>
  );
};

export default ContactInfoSection; 