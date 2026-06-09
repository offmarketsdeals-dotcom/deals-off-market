import React from 'react';
import { Box, Container, Typography, Stack, Button } from '@mui/material';
import { Home, Timer, BadgeDollarSign, Handshake, FileText, ArrowRight } from 'lucide-react';

// Clean white + muted forest-green scheme (client reference:
// colour-design-scheme.jpeg). Black headings, solid forest-green accents
// and buttons, pale-green icon circles — no gradients.
const FOREST = '#3A7D44';
const FOREST_DARK = '#2C5E34';
const TINT = '#EAF1E7';
const INK = '#161616';
const MUTED = '#5F5F5C';

// Same icons as the client's reference design.
const features = [
  { icon: Home, title: 'Sell As-Is', description: 'No repairs, cleaning or updates needed.' },
  { icon: Timer, title: 'Fast Closings', description: 'Close in as little as 7–14 days.' },
  { icon: BadgeDollarSign, title: 'No Fees', description: 'We pay our closing costs. You pay $0.' },
  { icon: Handshake, title: 'Cash Offers', description: 'Fair, all-cash offers with no obligations.' },
  { icon: FileText, title: 'Simple Process', description: 'No showings. No hassle.' },
];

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

const WhyChooseUsSection = () => {
  const scrollToForm = () => {
    document.getElementById('seller-lead-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Box sx={{ py: { xs: 8, md: 11 }, backgroundColor: '#fff' }}>
      <Container maxWidth="lg">
        {/* Eyebrow + heading + subtitle */}
        <Stack spacing={1.5} alignItems="center" textAlign="center" sx={{ mb: { xs: 3.5, md: 4 } }}>
          <Typography
            sx={{
              fontSize: '0.82rem',
              fontWeight: 800,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: FOREST,
            }}
          >
            Where We Buy
          </Typography>
          <Typography
            component="h2"
            sx={{
              // 100% same as the homepage hero heading (Sora 800,
              // letter-spacing -0.035em, line-height 1.04) — solid black.
              color: INK,
              fontWeight: 800,
              fontSize: { xs: '2.1rem', md: '3.1rem' },
              lineHeight: 1.04,
              letterSpacing: '-0.035em',
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              maxWidth: 860,
            }}
          >
            We Buy Houses Anywhere in Ohio
          </Typography>
          <Typography sx={{ color: MUTED, fontSize: { xs: '1rem', md: '1.1rem' }, lineHeight: 1.55, maxWidth: 720 }}>
            We purchase homes in any condition, in any situation. Fast, simple, and hassle-free.
          </Typography>
        </Stack>

        {/* Cities — black text with green dot separators */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            columnGap: { xs: 1.5, md: 2.25 },
            rowGap: 0.75,
            mb: 1.25,
          }}
        >
          {ohioCities.map((city, i) => (
            <React.Fragment key={city}>
              {i > 0 && <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: FOREST, flexShrink: 0 }} />}
              <Typography sx={{ color: INK, fontWeight: 700, fontSize: { xs: '0.95rem', md: '1.05rem' } }}>
                {city}
              </Typography>
            </React.Fragment>
          ))}
        </Box>
        <Typography align="center" sx={{ color: FOREST, fontWeight: 800, fontSize: '1.05rem', mb: { xs: 5, md: 6 } }}>
          And All Surrounding Areas
        </Typography>

        {/* Feature cards — white, subtle border, pale-green icon circle */}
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
                border: '1px solid #E7E7E2',
                borderRadius: '16px',
                px: { xs: 2, md: 2 },
                py: { xs: 3, md: 3.5 },
                transition: 'all 0.25s ease',
                '&:hover': {
                  borderColor: `${FOREST}55`,
                  boxShadow: '0 14px 30px -16px rgba(44,94,52,0.35)',
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  backgroundColor: TINT,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <feature.icon size={28} color={FOREST} strokeWidth={1.9} />
              </Box>
              <Typography sx={{ color: INK, fontWeight: 800, fontSize: '1.05rem', mb: 0.75, fontFamily: '"Sora", sans-serif' }}>
                {feature.title}
              </Typography>
              <Typography sx={{ color: MUTED, fontSize: '0.86rem', lineHeight: 1.5 }}>
                {feature.description}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* CTA — solid forest green, white text */}
        <Box sx={{ mt: { xs: 5, md: 6 }, display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={scrollToForm}
            endIcon={<ArrowRight size={20} strokeWidth={2.4} />}
            sx={{
              backgroundColor: FOREST,
              color: '#fff',
              fontWeight: 700,
              fontSize: '1.02rem',
              py: 1.6,
              px: 5,
              borderRadius: '10px',
              textTransform: 'none',
              boxShadow: '0 14px 30px -14px rgba(44,94,52,0.6)',
              '&:hover': { backgroundColor: FOREST_DARK, transform: 'translateY(-2px)' },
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
