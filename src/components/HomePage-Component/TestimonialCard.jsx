import React from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { Quote, Star } from 'lucide-react';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const TestimonialCard = ({ testimonial }) => {
  return (
    <Box
      sx={{
        position: 'relative',
        p: { xs: 3, md: 3.5 },
        borderRadius: '18px',
        bgcolor: 'rgba(255, 255, 255, 0.04)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(239, 213, 138, 0.18)',
        boxShadow:
          '0 24px 48px -18px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        transition: 'all 0.35s ease',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        '&:hover': {
          transform: 'translateY(-4px)',
          bgcolor: 'rgba(255, 255, 255, 0.06)',
          borderColor: 'rgba(239, 213, 138, 0.35)',
          boxShadow:
            '0 32px 60px -18px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 18,
          right: 18,
          color: 'rgba(239, 213, 138, 0.25)',
        }}
      >
        <Quote size={36} strokeWidth={1.6} fill="currentColor" />
      </Box>

      {/* Star rating */}
      <Box sx={{ display: 'flex', gap: 0.4, mb: 2 }}>
        {[...Array(5)].map((_, i) => (
          <Star key={i} size={14} fill={GOLD_HIGHLIGHT} color={GOLD_HIGHLIGHT} strokeWidth={1.5} />
        ))}
      </Box>

      <Typography
        sx={{
          color: 'rgba(240, 233, 214, 0.92)',
          fontSize: '0.95rem',
          lineHeight: 1.7,
          mb: 3,
          flexGrow: 1,
        }}
      >
        “{testimonial.text}”
      </Typography>

      {/* Identity */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar
          src={testimonial.image}
          alt={testimonial.name}
          sx={{
            width: 48,
            height: 48,
            border: '2px solid rgba(239, 213, 138, 0.5)',
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: '0.98rem',
              color: '#fff',
              lineHeight: 1.2,
            }}
          >
            {testimonial.name}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.78rem',
              fontWeight: 500,
              color: GOLD_HIGHLIGHT,
              opacity: 0.8,
              mt: 0.4,
            }}
          >
            {testimonial.role || 'Verified Investor'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default TestimonialCard;
