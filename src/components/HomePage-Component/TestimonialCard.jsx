import React from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { Quote } from 'lucide-react';

const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const GOLD_DEEP = '#7B5A1F';

const TestimonialCard = ({ testimonial }) => {
  return (
    <Box
      sx={{
        position: 'relative',
        flex: 1,
        minWidth: { xs: '100%', md: 280 },
        maxWidth: { xs: '100%', md: 380 },
        p: { xs: 3, md: 3.5 },
        borderRadius: '16px',
        bgcolor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(6px)',
        border: '1px solid rgba(182, 138, 55, 0.18)',
        boxShadow:
          '0 6px 18px -8px rgba(123, 90, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
          transform: 'translateY(-3px)',
          bgcolor: '#fff',
          borderColor: 'rgba(182, 138, 55, 0.35)',
          boxShadow:
            '0 16px 30px -10px rgba(123, 90, 31, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 16,
          right: 16,
          color: 'rgba(182, 138, 55, 0.25)',
        }}
      >
        <Quote size={36} strokeWidth={1.6} fill="currentColor" />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.25 }}>
        <Avatar
          src={testimonial.image}
          alt={testimonial.name}
          sx={{
            width: 48,
            height: 48,
            border: '2px solid rgba(182, 138, 55, 0.4)',
          }}
        />
        <Box>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: '0.98rem',
              color: INK_HEADING,
              lineHeight: 1.2,
            }}
          >
            {testimonial.name}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.74rem',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: GOLD_DEEP,
              mt: 0.25,
            }}
          >
            Verified Investor
          </Typography>
        </Box>
      </Box>

      <Typography
        sx={{
          color: INK_BODY,
          fontSize: '0.9rem',
          lineHeight: 1.7,
          fontStyle: 'italic',
          flexGrow: 1,
        }}
      >
        “{testimonial.text}”
      </Typography>
    </Box>
  );
};

export default TestimonialCard;
