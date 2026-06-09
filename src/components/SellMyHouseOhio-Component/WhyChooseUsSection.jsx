import React from 'react';
import { Box, Container, Typography, Stack, Button } from '@mui/material';
import { Home, Timer, BadgeDollarSign, Handshake, FileText } from 'lucide-react';

// Premium black + gold + cream (matches /contact). One consistent gold accent
// across every item — clean and professional, not colourful.
const GOLD = '#C9A14E';
const GOLD_LIGHT = '#EFD58A';
const GOLD_DEEP = '#8C6920';
const INK = '#161616';
const MUTED = '#7C786E';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

// Major Ohio markets the client actively purchases in.
const ohioCities = [
  'Cleveland',
  'Columbus',
  'Cincinnati',
  'Toledo',
  'Akron',
  'Dayton',
  'Canton',
  'Youngstown',
];

// Same icons as the client's reference design.
const features = [
  { icon: Home, title: 'Sell As-Is', description: 'No repairs, cleaning or updates needed.' },
  { icon: Timer, title: 'Fast Closings', description: 'Close in as little as 7-14 days.' },
  { icon: BadgeDollarSign, title: 'No Fees', description: 'We pay your closing costs. Your fee: $0.' },
  { icon: Handshake, title: 'Cash Offers', description: 'Fair, all-cash offers with no obligations.' },
  { icon: FileText, title: 'Simple Process', description: 'No showings. No hassle.' },
];

const WhyChooseUsSection = () => {
  const scrollToForm = () => {
    document.getElementById('seller-lead-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        // Warm cream backdrop — the approved page base.
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F7F3E9 100%)',
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={2} alignItems="center" textAlign="center" sx={{ mb: { xs: 4, md: 5 } }}>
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
            What We Buy
          </Typography>
          <Typography
            component="h2"
            sx={{
              color: INK,
              fontWeight: 800,
              fontSize: { xs: '2rem', md: '3rem' },
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              maxWidth: 800,
            }}
          >
            We Buy Houses Anywhere in Ohio
          </Typography>
          <Typography sx={{ color: MUTED, fontSize: '1.05rem', lineHeight: 1.6, maxWidth: 620 }}>
            We purchase homes in any condition, in any situation.
          </Typography>
        </Stack>

        {/* City chips + surrounding areas */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 1.25,
            mb: 2,
          }}
        >
          {ohioCities.map((city) => (
            <Box
              key={city}
              sx={{
                px: 1.8,
                py: 0.7,
                borderRadius: '999px',
                backgroundColor: 'rgba(201,161,78,0.08)',
                border: '1px solid rgba(201,161,78,0.30)',
                color: GOLD_DEEP,
                fontWeight: 600,
                fontSize: '0.88rem',
                lineHeight: 1.2,
              }}
            >
              {city}
            </Box>
          ))}
        </Box>
        <Typography
          align="center"
          sx={{
            fontWeight: 800,
            fontSize: '1rem',
            mb: { xs: 5, md: 7 },
            background: goldText,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          And All Surrounding Areas
        </Typography>

        {/* Feature cards */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
            gap: { xs: 2, md: 2.5 },
          }}
        >
          {features.map((feature, i) => (
            <Box
              key={i}
              sx={{
                textAlign: 'center',
                backgroundColor: '#fff',
                border: '1px solid rgba(201,161,78,0.18)',
                borderRadius: '18px',
                px: { xs: 2, md: 2.5 },
                py: { xs: 3, md: 4 },
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-6px)',
                  boxShadow: '0 20px 38px rgba(201,161,78,0.20)',
                  borderColor: `${GOLD}66`,
                },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.75 }}>
                <feature.icon size={38} color={GOLD_DEEP} strokeWidth={1.75} />
              </Box>
              <Typography
                sx={{
                  color: INK,
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  mb: 1,
                  fontFamily: '"Sora", sans-serif',
                }}
              >
                {feature.title}
              </Typography>
              <Typography sx={{ color: MUTED, fontSize: '0.9rem', lineHeight: 1.55 }}>
                {feature.description}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* CTA */}
        <Box sx={{ mt: { xs: 5, md: 7 }, display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={scrollToForm}
            endIcon={<span style={{ fontSize: 18, lineHeight: 1 }}>→</span>}
            sx={{
              background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, ${GOLD_DEEP} 100%)`,
              color: '#1B1408',
              fontWeight: 800,
              fontSize: 15,
              py: 1.5,
              px: 4.5,
              borderRadius: '999px',
              textTransform: 'none',
              boxShadow: '0 14px 30px rgba(201,161,78,0.32)',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 18px 38px rgba(201,161,78,0.45)' },
            }}
          >
            Get Your Cash Offer
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default WhyChooseUsSection;
