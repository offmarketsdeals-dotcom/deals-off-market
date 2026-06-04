import React from 'react';
import { Box, Container, Typography, Stack } from '@mui/material';
import { DollarSign, Clock, Home, Shield, TrendingUp, Heart } from 'lucide-react';

// Premium black + gold + cream (matches /contact). One consistent gold accent
// across every card — clean and professional, not colourful.
const GOLD = '#C9A14E';
const GOLD_LIGHT = '#EFD58A';
const GOLD_DEEP = '#8C6920';
const INK = '#161616';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const reasons = [
  {
    icon: DollarSign,
    title: 'Fair Cash Offers',
    description:
      'Get a competitive cash offer based on real market data — no lowball tactics.',
  },
  {
    icon: Clock,
    title: 'Close in 72 Hours',
    description:
      'Need to sell fast? We can close on your timeline, sometimes in as little as 3 days.',
  },
  {
    icon: Home,
    title: 'Any Condition',
    description:
      'Sell as-is. No repairs, no cleaning, no staging. We buy houses in any condition.',
  },
  {
    icon: Shield,
    title: 'No Hidden Fees',
    description:
      'No agent commissions, no closing costs. The offer we make is what you get.',
  },
  {
    icon: TrendingUp,
    title: 'Market Expertise',
    description:
      'Years of experience in the Ohio real estate market working in your favor.',
  },
  {
    icon: Heart,
    title: 'Hassle-Free',
    description:
      'We handle all the paperwork and logistics. You just collect your check.',
  },
];

const WhyChooseUsSection = () => {
  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        // Warm cream backdrop — the approved page base.
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F7F3E9 100%)',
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
              background: goldText,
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
              color: INK,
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
                border: '1px solid rgba(201,161,78,0.18)',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                // Single gold top accent bar.
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: `linear-gradient(90deg, ${GOLD_LIGHT}, ${GOLD}, ${GOLD_DEEP})`,
                },
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 24px 44px rgba(201,161,78,0.20)',
                  borderColor: `${GOLD}66`,
                },
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '16px',
                  background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_DEEP} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 3,
                  boxShadow: '0 10px 24px rgba(201,161,78,0.35)',
                }}
              >
                <reason.icon size={28} color="#fff" />
              </Box>
              <Typography
                sx={{
                  color: INK,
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
