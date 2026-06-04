import React from 'react';
import { Box, Container, Typography, Button, Stack } from '@mui/material';
import { ShieldCheck, Clock, Star, ArrowRight, TrendingUp, DollarSign } from 'lucide-react';

// Premium black + gold palette (matches /contact, the approved reference).
// Single restrained accent — no rainbow — for a clean, professional look.
const GOLD = '#C9A14E';
const GOLD_LIGHT = '#EFD58A';
const GOLD_DEEP = '#8C6920';

const HeroSection = ({ stepRef, leadFormRef }) => {
  const scrollToSection = (ref) => {
    if (ref && ref.current) ref.current.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: { xs: '92vh', md: '100vh' },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#070707',
        // Deep, even dark wash over the house photo with only a faint gold
        // glow — restrained and premium, never playful.
        backgroundImage: `
          radial-gradient(900px 560px at 78% 16%, rgba(201,161,78,0.18) 0%, transparent 62%),
          radial-gradient(820px 560px at 16% 88%, rgba(201,161,78,0.12) 0%, transparent 62%),
          linear-gradient(rgba(7,7,7,0.86), rgba(7,7,7,0.94)),
          url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=2070&auto=format&fit=crop')
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: { xs: 'scroll', md: 'fixed' },
        pt: { xs: 12, md: 8 },
        pb: { xs: 8, md: 8 },
      }}
    >
      {/* Subtle gold vignette — quiet depth, no floating colour orbs */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(1100px 600px at 50% 0%, rgba(201,161,78,0.10) 0%, transparent 60%)',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        <Stack spacing={4} alignItems="center" textAlign="center">
          {/* Eyebrow badge */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2.5,
              py: 1,
              borderRadius: '999px',
              border: `1px solid ${GOLD}55`,
              backgroundColor: 'rgba(201,161,78,0.08)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Star size={16} color={GOLD_LIGHT} fill={GOLD_LIGHT} />
            <Typography
              sx={{
                color: 'rgba(255,255,255,0.9)',
                fontSize: '0.8rem',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              Sell Off-Market — Direct to Buyers
            </Typography>
          </Box>

          {/* Main heading */}
          <Typography
            variant="h1"
            sx={{
              color: '#fff',
              fontWeight: 800,
              fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.5rem' },
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              fontFamily: '"Sora", sans-serif',
            }}
          >
            Sell Your Ohio Property
            <Box
              component="span"
              sx={{
                display: 'block',
                fontFamily: '"Playfair Display", serif',
                fontStyle: 'italic',
                fontWeight: 700,
                background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 45%, ${GOLD_DEEP} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              in 72 Hours
            </Box>
          </Typography>

          {/* Subheading */}
          <Typography
            sx={{
              color: 'rgba(255, 255, 255, 0.78)',
              fontSize: { xs: '1rem', md: '1.25rem' },
              maxWidth: 600,
              lineHeight: 1.6,
            }}
          >
            No agents. No fees. No hassle. Get a fair cash offer directly from our
            investment fund.
          </Typography>

          {/* Trust badges — one quiet gold treatment */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
            {[
              { icon: ShieldCheck, text: 'Licensed & Insured' },
              { icon: Clock, text: '72 Hour Guarantee' },
              { icon: Star, text: 'A+ BBB Rating' },
            ].map((badge, i) => (
              <Box
                key={i}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 2,
                  py: 1,
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(201,161,78,0.28)',
                }}
              >
                <badge.icon size={18} color={GOLD_LIGHT} />
                <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', fontWeight: 600 }}>
                  {badge.text}
                </Typography>
              </Box>
            ))}
          </Stack>

          {/* CTA buttons */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
            <Button
              onClick={() => scrollToSection(leadFormRef)}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 55%, ${GOLD_DEEP} 100%)`,
                color: '#1B1408',
                fontWeight: 800,
                fontSize: '1rem',
                px: 4,
                py: 1.75,
                borderRadius: '999px',
                textTransform: 'none',
                boxShadow: `0 12px 30px rgba(201,161,78,0.32)`,
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 16px 38px rgba(201,161,78,0.45)`,
                },
              }}
            >
              Get Your Cash Offer
              <ArrowRight size={20} style={{ marginLeft: 8 }} />
            </Button>
            <Button
              onClick={() => scrollToSection(stepRef)}
              sx={{
                border: `1px solid ${GOLD}66`,
                backgroundColor: 'rgba(255,255,255,0.03)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '1rem',
                px: 4,
                py: 1.75,
                borderRadius: '999px',
                textTransform: 'none',
                '&:hover': { backgroundColor: 'rgba(201,161,78,0.12)', borderColor: `${GOLD}99` },
              }}
            >
              How It Works
            </Button>
          </Stack>

          {/* Stats row — uniform gold cards */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: { xs: 1.5, md: 3 },
              mt: 4,
              width: '100%',
              maxWidth: 640,
            }}
          >
            {[
              { value: '250+', label: 'Properties Purchased', icon: TrendingUp },
              { value: '$50M+', label: 'Investment Capital', icon: DollarSign },
              { value: '98%', label: 'Seller Satisfaction', icon: Star },
            ].map((stat, i) => (
              <Box
                key={i}
                sx={{
                  textAlign: 'center',
                  p: { xs: 1.75, md: 2.5 },
                  borderRadius: '18px',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(201,161,78,0.22)',
                  backdropFilter: 'blur(8px)',
                  transition: 'all 0.3s ease',
                  '&:hover': { transform: 'translateY(-4px)', borderColor: `${GOLD}66`, boxShadow: `0 14px 30px rgba(201,161,78,0.18)` },
                }}
              >
                <Typography
                  sx={{
                    background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    fontWeight: 800,
                    fontSize: { xs: '1.5rem', md: '2.4rem' },
                    fontFamily: '"Sora", sans-serif',
                    lineHeight: 1.1,
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: { xs: '0.66rem', md: '0.8rem' }, mt: 0.5 }}>
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default HeroSection;
