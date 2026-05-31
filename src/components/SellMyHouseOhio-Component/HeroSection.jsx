import React from 'react';
import { Box, Container, Typography, Button, Stack } from '@mui/material';
import { ShieldCheck, Clock, Star, ArrowRight, TrendingUp, DollarSign } from 'lucide-react';

// Brand gold (kept as the lead accent) + a vibrant supporting palette so the
// page reads "colorful & alive" per client direction — without losing the
// premium black base.
const GOLD = '#C9A14E';
const GOLD_LIGHT = '#EFD58A';
const GOLD_DEEP = '#8C6920';
const EMERALD = '#10B981';
const CYAN = '#06B6D4';
const INDIGO = '#6366F1';
const ROSE = '#F43F5E';
const AMBER = '#F59E0B';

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
        backgroundColor: '#070A14',
        // Multi-color aurora layered over the house photo — deep indigo,
        // emerald and gold tints bleed through the dark so the hero feels
        // colorful while keeping the text crisp and readable.
        backgroundImage: `
          radial-gradient(900px 500px at 12% 18%, rgba(99,102,241,0.32) 0%, transparent 60%),
          radial-gradient(800px 520px at 88% 12%, rgba(16,185,129,0.26) 0%, transparent 60%),
          radial-gradient(900px 600px at 78% 88%, rgba(244,63,94,0.20) 0%, transparent 60%),
          radial-gradient(700px 500px at 20% 92%, rgba(201,161,78,0.26) 0%, transparent 60%),
          linear-gradient(rgba(7,10,20,0.82), rgba(7,10,20,0.92)),
          url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=2070&auto=format&fit=crop')
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: { xs: 'scroll', md: 'fixed' },
        pt: { xs: 12, md: 8 },
        pb: { xs: 8, md: 8 },
        '@keyframes heroFloat': {
          '0%,100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-28px) scale(1.06)' },
        },
      }}
    >
      {/* Floating colour orbs */}
      {[
        { c: INDIGO, top: '8%', left: '4%', size: 360, dur: '9s' },
        { c: EMERALD, top: '12%', right: '6%', size: 320, dur: '11s' },
        { c: ROSE, bottom: '6%', right: '14%', size: 300, dur: '13s' },
        { c: GOLD, bottom: '10%', left: '8%', size: 340, dur: '10s' },
      ].map((o, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            top: o.top,
            bottom: o.bottom,
            left: o.left,
            right: o.right,
            width: { xs: o.size * 0.55, md: o.size },
            height: { xs: o.size * 0.55, md: o.size },
            borderRadius: '50%',
            background: `radial-gradient(circle, ${o.c}55 0%, transparent 70%)`,
            filter: 'blur(60px)',
            pointerEvents: 'none',
            animation: `heroFloat ${o.dur} ease-in-out infinite`,
          }}
        />
      ))}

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
              border: '1px solid transparent',
              background: `linear-gradient(#0b1020,#0b1020) padding-box, linear-gradient(135deg, ${GOLD_LIGHT}, ${EMERALD}, ${INDIGO}) border-box`,
              backdropFilter: 'blur(10px)',
            }}
          >
            <Star size={16} color={GOLD_LIGHT} fill={GOLD_LIGHT} />
            <Typography
              sx={{
                color: '#fff',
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
                background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${AMBER} 40%, ${ROSE} 75%, ${INDIGO} 100%)`,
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
              color: 'rgba(255, 255, 255, 0.82)',
              fontSize: { xs: '1rem', md: '1.25rem' },
              maxWidth: 600,
              lineHeight: 1.6,
            }}
          >
            No agents. No fees. No hassle. Get a fair cash offer directly from our
            investment fund.
          </Typography>

          {/* Trust badges — each with its own colour */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
            {[
              { icon: ShieldCheck, text: 'Licensed & Insured', c: EMERALD },
              { icon: Clock, text: '72 Hour Guarantee', c: CYAN },
              { icon: Star, text: 'A+ BBB Rating', c: GOLD_LIGHT },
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
                  backgroundColor: `${badge.c}1A`,
                  border: `1px solid ${badge.c}55`,
                }}
              >
                <badge.icon size={18} color={badge.c} />
                <Typography sx={{ color: 'rgba(255,255,255,0.92)', fontSize: '0.85rem', fontWeight: 600 }}>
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
                background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${AMBER} 55%, ${GOLD_DEEP} 100%)`,
                color: '#1B1408',
                fontWeight: 800,
                fontSize: '1rem',
                px: 4,
                py: 1.75,
                borderRadius: '999px',
                textTransform: 'none',
                boxShadow: `0 12px 34px ${AMBER}66`,
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 16px 40px ${AMBER}88`,
                },
              }}
            >
              Get Your Cash Offer
              <ArrowRight size={20} style={{ marginLeft: 8 }} />
            </Button>
            <Button
              onClick={() => scrollToSection(stepRef)}
              sx={{
                border: '1px solid transparent',
                background: `linear-gradient(#0b1020,#0b1020) padding-box, linear-gradient(135deg, ${EMERALD}, ${CYAN}, ${INDIGO}) border-box`,
                color: '#fff',
                fontWeight: 600,
                fontSize: '1rem',
                px: 4,
                py: 1.75,
                borderRadius: '999px',
                textTransform: 'none',
                '&:hover': { background: `linear-gradient(#11162b,#11162b) padding-box, linear-gradient(135deg, ${EMERALD}, ${CYAN}, ${INDIGO}) border-box` },
              }}
            >
              How It Works
            </Button>
          </Stack>

          {/* Stats row — colourful cards */}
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
              { value: '250+', label: 'Properties Purchased', c: EMERALD, icon: TrendingUp },
              { value: '$50M+', label: 'Investment Capital', c: GOLD_LIGHT, icon: DollarSign },
              { value: '98%', label: 'Seller Satisfaction', c: ROSE, icon: Star },
            ].map((stat, i) => (
              <Box
                key={i}
                sx={{
                  textAlign: 'center',
                  p: { xs: 1.75, md: 2.5 },
                  borderRadius: '18px',
                  background: `linear-gradient(160deg, ${stat.c}22 0%, rgba(255,255,255,0.02) 100%)`,
                  border: `1px solid ${stat.c}40`,
                  backdropFilter: 'blur(8px)',
                  transition: 'all 0.3s ease',
                  '&:hover': { transform: 'translateY(-4px)', borderColor: `${stat.c}99`, boxShadow: `0 14px 30px ${stat.c}33` },
                }}
              >
                <Typography
                  sx={{
                    color: stat.c,
                    fontWeight: 800,
                    fontSize: { xs: '1.5rem', md: '2.4rem' },
                    fontFamily: '"Sora", sans-serif',
                    lineHeight: 1.1,
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: { xs: '0.66rem', md: '0.8rem' }, mt: 0.5 }}>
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
