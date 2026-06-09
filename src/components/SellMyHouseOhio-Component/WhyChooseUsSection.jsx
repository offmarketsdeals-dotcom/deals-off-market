import React from 'react';
import { Box, Container, Typography, Stack } from '@mui/material';
import { Home, Users, Clock, FileText, BarChart3, DollarSign } from 'lucide-react';

// Premium black + gold + cream (matches /contact). One consistent gold accent
// across every item — clean and professional, not colourful.
const GOLD = '#C9A14E';
const GOLD_DEEP = '#8C6920';
const INK = '#161616';
const MUTED = '#7C786E';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const reasons = [
  {
    icon: Home,
    title: 'Sell As-Is',
    description: 'No repairs, no cleaning and no showings.',
  },
  {
    icon: Users,
    title: 'Access Multiple Investors',
    description: 'Your property is reviewed by our network of cash buyers.',
  },
  {
    icon: Clock,
    title: 'Fast Close',
    description: 'Close on your timeline, sometimes in as little as 7 days.',
  },
  {
    icon: FileText,
    title: 'No Hidden Fees',
    description: 'No commissions, no closing costs. What we offer is what you get.',
  },
  {
    icon: BarChart3,
    title: 'Ohio Market Experts',
    description: 'We specialize in Ohio investment properties and know local markets.',
  },
  {
    icon: DollarSign,
    title: 'Free Property Review',
    description: 'Get a cash offer with absolutely no cost or obligation.',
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
        <Stack spacing={2} alignItems="center" textAlign="center" sx={{ mb: { xs: 6, md: 8 } }}>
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
            Why Homeowners Choose Us
          </Typography>
          <Typography
            component="h2"
            sx={{
              color: INK,
              fontWeight: 800,
              fontSize: { xs: '2rem', md: '3rem' },
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              maxWidth: 700,
            }}
          >
            A Better Way to Sell Your Home
          </Typography>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            rowGap: { xs: 5, md: 7 },
            columnGap: 4,
          }}
        >
          {reasons.map((reason, i) => (
            <Box key={i} sx={{ textAlign: 'center', px: { xs: 1, md: 3 } }}>
              <Box
                sx={{
                  width: 76,
                  height: 76,
                  borderRadius: '50%',
                  background: 'rgba(201,161,78,0.12)',
                  border: `1px solid ${GOLD}40`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2.5,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'rgba(201,161,78,0.2)',
                    transform: 'translateY(-4px)',
                    boxShadow: '0 16px 30px rgba(201,161,78,0.22)',
                  },
                }}
              >
                <reason.icon size={32} color={GOLD_DEEP} strokeWidth={1.75} />
              </Box>
              <Typography
                sx={{
                  color: INK,
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  mb: 1,
                  fontFamily: '"Sora", sans-serif',
                }}
              >
                {reason.title}
              </Typography>
              <Typography sx={{ color: MUTED, fontSize: '0.95rem', lineHeight: 1.6, maxWidth: 300, mx: 'auto' }}>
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
