import React from 'react';
import { Box, Typography } from '@mui/material';

const GOLD = '#B68A37';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  maxWidth = 720,
}) => {
  return (
    <Box
      sx={{
        textAlign: align,
        mb: { xs: 4, md: 6 },
        mx: align === 'center' ? 'auto' : 0,
        maxWidth,
      }}
    >
      {eyebrow && (
        <Typography
          sx={{
            fontSize: { xs: '0.74rem', md: '0.82rem' },
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: GOLD,
            mb: 1.25,
          }}
        >
          {eyebrow}
        </Typography>
      )}
      <Typography
        component="h2"
        sx={{
          fontFamily: '"Playfair Display", Georgia, serif',
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: { xs: '1.85rem', sm: '2.25rem', md: '2.6rem' },
          lineHeight: 1.1,
          background: goldText,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          mb: subtitle ? 1.25 : 0,
          letterSpacing: '-0.015em',
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          sx={{
            color: INK_MUTED,
            fontSize: { xs: '0.95rem', md: '1.02rem' },
            lineHeight: 1.65,
            maxWidth: align === 'center' ? 600 : '100%',
            mx: align === 'center' ? 'auto' : 0,
          }}
        >
          {subtitle}
        </Typography>
      )}
    </Box>
  );
};

export default SectionHeader;
