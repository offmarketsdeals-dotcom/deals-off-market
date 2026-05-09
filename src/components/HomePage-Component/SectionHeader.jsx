import React from 'react';
import { Box, Typography } from '@mui/material';

const GOLD = '#B68A37';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';
// Darker charcoal used for subtitle text on light/cream sections — per
// client feedback, the previous mid-gray (`INK_MUTED`) blended into the
// cream bg and made supporting copy easy to skip. Bumping to near-black
// gives the section hierarchy a much stronger primary→secondary read.
const INK_SUBTITLE_LIGHT = '#262626';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  maxWidth = 720,
  tone = 'light',
}) => {
  const subtitleColor =
    tone === 'dark' ? 'rgba(247, 243, 233, 0.78)' : INK_SUBTITLE_LIGHT;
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
          fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
          fontWeight: 800,
          fontSize: { xs: '1.85rem', sm: '2.25rem', md: '2.6rem' },
          lineHeight: 1.1,
          background: goldText,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          // No shadow on light/cream sections — even subtle shadow against
          // cream creates an unwanted harsh outline. Dark sections keep
          // their soft shadow because it disappears against the dark bg
          // anyway. Light sections rely on the gold gradient + bumped
          // weight (800) for contrast.
          filter: tone === 'dark'
            ? 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35))'
            : 'none',
          mb: subtitle ? 1.25 : 0,
          letterSpacing: '-0.015em',
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          sx={{
            color: subtitleColor,
            fontSize: { xs: '0.97rem', md: '1.05rem' },
            fontWeight: 500,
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
