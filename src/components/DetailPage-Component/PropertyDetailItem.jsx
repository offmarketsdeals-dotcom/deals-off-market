import React from 'react';
import { Box, Typography } from '@mui/material';

const PropertyDetailItem = ({ icon, text }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 2,
        py: 1.5,
        borderRadius: '10px',
        bgcolor: 'rgba(255, 255, 255, 0.65)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.18)',
        boxShadow:
          '0 4px 12px -6px rgba(123, 90, 31, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
        transition: 'all 0.25s ease',
        height: '100%',
        '&:hover': {
          bgcolor: 'rgba(255, 255, 255, 0.85)',
          borderColor: 'rgba(182, 138, 55, 0.35)',
          transform: 'translateY(-1px)',
        },
      }}
    >
      {icon &&
        React.cloneElement(icon, {
          sx: {
            color: '#B68A37',
            fontSize: '1.15rem',
            flexShrink: 0,
          },
        })}
      <Typography
        sx={{
          fontSize: '0.88rem',
          fontWeight: 600,
          color: '#3A3A3A',
          letterSpacing: '0.01em',
          wordBreak: 'break-word',
        }}
      >
        {text}
      </Typography>
    </Box>
  );
};

export default PropertyDetailItem;
