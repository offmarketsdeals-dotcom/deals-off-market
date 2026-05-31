import React from 'react';
import { Box, Container, Typography, Stack } from '@mui/material';
import { DollarSign, Clock, Home, Shield, TrendingUp, Heart } from 'lucide-react';

const GOLD_DEEP = '#8C6920';
const DARK = '#0B0C0D';

// Each reason gets its own vibrant gradient so the grid feels colourful and
// alive (client direction) instead of one repeated gold tile.
const reasons = [
  {
    icon: DollarSign,
    title: 'Fair Cash Offers',
    description:
      'Get a competitive cash offer based on real market data — no lowball tactics.',
    from: '#10B981',
    to: '#059669',
  },
  {
    icon: Clock,
    title: 'Close in 72 Hours',
    description:
      'Need to sell fast? We can close on your timeline, sometimes in as little as 3 days.',
    from: '#06B6D4',
    to: '#0E7490',
  },
  {
    icon: Home,
    title: 'Any Condition',
    description:
      'Sell as-is. No repairs, no cleaning, no staging. We buy houses in any condition.',
    from: '#6366F1',
    to: '#4338CA',
  },
  {
    icon: Shield,
    title: 'No Hidden Fees',
    description:
      'No agent commissions, no closing costs. The offer we make is what you get.',
    from: '#F59E0B',
    to: '#B45309',
  },
  {
    icon: TrendingUp,
    title: 'Market Expertise',
    description:
      'Years of experience in the Ohio real estate market working in your favor.',
    from: '#8B5CF6',
    to: '#6D28D9',
  },
  {
    icon: Heart,
    title: 'Hassle-Free',
    description:
      'We handle all the paperwork and logistics. You just collect your check.',
    from: '#F43F5E',
    to: '#BE123C',
  },
];

const WhyChooseUsSection = () => {
  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        // Soft tinted backdrop so the white cards pop with colour.
        background:
          'linear-gradient(180deg, #FFFFFF 0%, #FBFAFF 100%)',
        backgroundImage: `
          radial-gradient(600px 400px at 0% 0%, rgba(99,102,241,0.06) 0%, transparent 60%),
          radial-gradient(600px 400px at 100% 100%, rgba(16,185,129,0.06) 0%, transparent 60%)
        `,
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={2} alignItems="center" textAlign="center" sx={{ mb: 8 }}>
          <Typography
            sx={{
              fontSize: '0.85rem',
              fontWeight: 800,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              background: 'linear-gradient(135deg, #8C6920, #10B981, #6366F1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Why Choose Us
          </Typography>
          <Typography
            variant="h2"
            sx={{
              color: DARK,
              fontWeight: 800,
              fontSize: { xs: '2rem', md: '3rem' },
              fontFamily: '"Sora", sans-serif',
              maxWidth: 700,
            }}
          >
            The Smartest Way to Sell Your Home
          </Typography>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {reasons.map((reason, i) => (
            <Box
              key={i}
              sx={{
                position: 'relative',
                p: 4,
                borderRadius: '20px',
                backgroundColor: '#fff',
                border: '1px solid rgba(0,0,0,0.06)',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                // Coloured top accent bar per card.
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: `linear-gradient(90deg, ${reason.from}, ${reason.to})`,
                },
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: `0 24px 44px ${reason.from}33`,
                  borderColor: `${reason.from}55`,
                },
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '16px',
                  background: `linear-gradient(135deg, ${reason.from} 0%, ${reason.to} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 3,
                  boxShadow: `0 10px 24px ${reason.from}55`,
                }}
              >
                <reason.icon size={28} color="#fff" />
              </Box>
              <Typography
                sx={{
                  color: DARK,
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  mb: 1.5,
                  fontFamily: '"Sora", sans-serif',
                }}
              >
                {reason.title}
              </Typography>
              <Typography sx={{ color: '#5B5B5B', fontSize: '0.95rem', lineHeight: 1.6 }}>
                {reason.description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default WhyChooseUsSection;
