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
    name: 'Mike R.',
    role: 'Investor • Cleveland, OH',
    text: "Honestly didn't expect much at first, but I ended up finding a duplex here that made sense numbers-wise. Way better than wasting hours refreshing Zillow all day.",
  },
  {
    id: 2,
    image:
      'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'Chris T.',
    role: 'Wholesaler • Toledo, OH',
    text: 'Posted a property on Friday night and had several real buyers reach out over the weekend. Most platforms are full of people talking — here the buyers actually move.',
  },
  {
    id: 3,
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'Daniel K.',
    role: 'Cash Buyer • Akron, OH',
    text: 'The Buy Box thing is actually useful. I stopped getting spam deals that make no sense and started receiving properties that fit what I buy.',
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
