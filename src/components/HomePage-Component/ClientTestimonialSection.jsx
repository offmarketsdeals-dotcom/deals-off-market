import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import TestimonialCard from './TestimonialCard';

const CHARCOAL_1 = '#0F1011';
const CHARCOAL_2 = '#1A1B1D';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD = '#B68A37';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const testimonials = [
  {
    id: 1,
    image:
      'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'Marcus Bennett',
    role: 'Buy & Hold Investor — Cleveland, OH',
    text: 'I closed three deals in eight months through OffMarket. Two of them I would have never seen on the MLS. Their matching is the real deal.',
  },
  {
    id: 2,
    image:
      'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'Priya Sharma',
    role: 'Multi-family Investor — Akron, OH',
    text: 'My Buy Box is dialed in — I only get deals that fit my criteria. Saved hours per week vs scrolling random sites. ROI on this platform is obvious.',
  },
  {
    id: 3,
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'David Chen',
    role: 'Wholesaler & Flipper — Toledo, OH',
    text: 'Posted my deal on Friday — had three serious offers by Sunday. The buyer network here is real, fast, and motivated.',
  },
];

const ClientTestimonialSection = () => {
  return (
    <Box
      sx={{
        py: { xs: 8, md: 11 },
        background: `linear-gradient(180deg, ${CHARCOAL_1} 0%, ${CHARCOAL_2} 100%)`,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(182, 138, 55, 0.4) 50%, transparent 100%)',
        },
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: { xs: 5, md: 7 } }}>
          <Typography
            sx={{
              fontSize: { xs: '0.74rem', md: '0.82rem' },
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: GOLD_HIGHLIGHT,
              mb: 1.25,
              opacity: 0.85,
            }}
          >
            What Our Investors Say
          </Typography>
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
              letterSpacing: '-0.02em',
              mb: 1.5,
            }}
          >
            Closed deals. Real investors.
          </Typography>
          <Typography
            sx={{
              color: 'rgba(240, 233, 214, 0.6)',
              fontSize: { xs: '0.95rem', md: '1.02rem' },
              maxWidth: 600,
              mx: 'auto',
              lineHeight: 1.65,
            }}
          >
            Stories from buyers and sellers who closed real off-market deals through our network.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: { xs: 2.5, md: 3 },
            alignItems: 'stretch',
          }}
        >
          {testimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default ClientTestimonialSection;
