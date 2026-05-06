import React from 'react';
import { Box, Typography } from '@mui/material';

const PropertyDetailItem = ({ icon, text }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        p: 1,
        gap:1,
        border: '1px solid #e0e0e0',
        borderRadius: 2,
        bgcolor: '#fff',
        width: { xs: '100%', sm: '170px' }, // Responsive width
        minWidth: { xs: '0', sm: '180px' },
        maxWidth: { xs: '100%', sm: '190px' },
        boxSizing: 'border-box',
        mb: { xs: 1, sm: 0 }, // Add margin bottom on mobile for spacing
      }}
    >
      {React.cloneElement(icon, { sx: { mr: 1.5, color: 'primary.main', fontSize: '1rem' } })}
      <Typography variant="body2" color="text.secondary" fontWeight={500} sx={{ wordBreak: 'break-word' }}>
        {text}
      </Typography>
    </Box>
  );
};

export default PropertyDetailItem; 