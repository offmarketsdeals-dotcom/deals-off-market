import React from 'react';
import { Box, Typography } from '@mui/material';

const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const ResidenceTypeCard = ({ title, description, svgPath, onClick }) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        position: 'relative',
        height: '100%',
        minHeight: 180,
        p: 3,
        borderRadius: '16px',
        bgcolor: 'rgba(255, 255, 255, 0.75)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.18)',
        cursor: 'pointer',
        boxShadow:
          '0 4px 12px -6px rgba(123, 90, 31, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        transition: 'all 0.3s ease',
        overflow: 'hidden',
        '&:hover': {
          transform: 'translateY(-4px)',
          bgcolor: '#fff',
          borderColor: 'rgba(182, 138, 55, 0.4)',
          boxShadow:
            '0 14px 28px -10px rgba(123, 90, 31, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
          '& .rt-icon': { transform: 'scale(1.08)' },
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: -40,
          right: -40,
          width: 120,
          height: 120,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(239, 213, 138, 0.2) 0%, transparent 70%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Box
        className="rt-icon"
        sx={{
          width: 64,
          height: 64,
          borderRadius: '14px',
          bgcolor: 'rgba(182, 138, 55, 0.1)',
          border: '1px solid rgba(182, 138, 55, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2.25,
          p: 1,
          position: 'relative',
          zIndex: 1,
          transition: 'transform 0.3s ease',
        }}
      >
        {svgPath ? (
          <Box
            component="img"
            src={svgPath}
            alt={title}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 1px 2px rgba(123, 90, 31, 0.2))',
            }}
          />
        ) : (
          <Box sx={{ width: '100%', height: '100%', bgcolor: GOLD, borderRadius: '8px' }} />
        )}
      </Box>

      <Typography
        sx={{
          fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
          fontWeight: 700,
          fontSize: '1.2rem',
          color: INK_HEADING,
          mb: 0.5,
          lineHeight: 1.15,
          position: 'relative',
          zIndex: 1,
        }}
      >
        {title}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.82rem',
          fontWeight: 600,
          letterSpacing: '0.05em',
          color: GOLD_DEEP,
          textTransform: 'uppercase',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {description}
      </Typography>
    </Box>
  );
};

export default ResidenceTypeCard;
