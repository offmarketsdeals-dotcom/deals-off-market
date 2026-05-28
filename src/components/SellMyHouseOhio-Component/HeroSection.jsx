import React from 'react';
import { Box, Container, Typography, Button, Card, CardContent } from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import VerifiedIcon from '@mui/icons-material/Verified';
import heroBg from '../../assets/herosection.avif';

const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine =
  'linear-gradient(90deg, #6B4F1B 0%, #EFD58A 25%, #8C6920 50%, #F2DC92 75%, #6B4F1B 100%)';

const HeroSection = ({ stepRef, leadFormRef }) => {
  const glassEffect = {
    background: 'rgba(239, 213, 138, 0.06)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(239, 213, 138, 0.25)',
    borderRadius: '12px',
  };

  const scrollToSection = (ref) => {
    if (ref && ref.current) ref.current.scrollIntoView({ behavior: 'smooth' });
  };

  const badges = [
    { icon: <ShieldOutlinedIcon sx={{ color: GOLD_BRIGHT, fontSize: 34 }} />, label: 'Licensed & Insured' },
    { icon: <AccessTimeIcon sx={{ color: GOLD_BRIGHT, fontSize: 34 }} />, label: '72-Hour Guarantee' },
    { icon: <VerifiedIcon sx={{ color: GOLD_BRIGHT, fontSize: 34 }} />, label: 'A+ BBB Rating' },
  ];

  const stats = [
    { value: '250+', label: 'Properties Purchased' },
    { value: '$50M+', label: 'Investment Capital' },
    { value: '98%', label: 'Seller Satisfaction' },
  ];

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.28)',
          zIndex: 0,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(135deg, rgba(11,12,13,0.85) 0%, rgba(27,20,8,0.7) 55%, rgba(11,12,13,0.9) 100%)',
          zIndex: 0,
        },
      }}
    >
      {/* Gold glow blobs */}
      <Box sx={{ position: 'absolute', top: '12%', left: '8%', width: 120, height: 120, borderRadius: '50%', background: 'rgba(217,180,95,0.18)', filter: 'blur(60px)', zIndex: 1 }} />
      <Box sx={{ position: 'absolute', bottom: '18%', right: '14%', width: 160, height: 160, borderRadius: '50%', background: 'rgba(217,180,95,0.12)', filter: 'blur(70px)', zIndex: 1 }} />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, py: { xs: 9, md: 6 } }}>
        <Box sx={{ textAlign: 'center', color: '#fff', px: { xs: 1, md: 2 } }}>
          <Typography sx={{ fontSize: { xs: '0.72rem', md: '0.8rem' }, fontWeight: 800, letterSpacing: '0.24em', textTransform: 'uppercase', color: GOLD_HIGHLIGHT, mb: 2 }}>
            Sell Off-Market — Direct to Buyers
          </Typography>

          <Typography
            component="h1"
            sx={{ fontFamily: '"Sora","Inter",sans-serif', fontWeight: 800, fontSize: { xs: '2.2rem', sm: '3rem', md: '4rem' }, lineHeight: 1.05, mb: 1 }}
          >
            Sell Your Ohio Property
          </Typography>

          <Typography
            sx={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 700,
              fontSize: { xs: '2rem', sm: '2.8rem', md: '3.6rem' },
              lineHeight: 1.05,
              mb: 3,
              background: goldText,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            in 72 Hours
          </Typography>

          <Typography sx={{ mb: 5, maxWidth: 700, mx: 'auto', fontWeight: 400, fontSize: { xs: '1.05rem', md: '1.2rem' }, color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
            No agents. No fees. No hassle. Get a fair cash offer directly from our investment fund.
          </Typography>

          {/* Trust badges */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, justifyContent: 'center', flexWrap: 'wrap', mb: 5 }}>
            {badges.map((b, i) => (
              <Card key={i} sx={{ ...glassEffect, flex: { sm: '1 1 0%' }, minWidth: { xs: '100%', sm: 220 }, maxWidth: 300 }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, py: '14px !important' }}>
                  {b.icon}
                  <Typography variant="body2" fontWeight={600} color="#F0E9D6">{b.label}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          {/* CTAs */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, justifyContent: 'center', mb: 7 }}>
            <Button
              onClick={() => scrollToSection(leadFormRef)}
              endIcon={<ArrowForward />}
              sx={{
                background: goldButtonShine,
                color: '#1B1408',
                height: 54,
                px: 4.5,
                fontSize: '1rem',
                fontWeight: 700,
                letterSpacing: '0.03em',
                borderRadius: '999px',
                textTransform: 'none',
                border: '1px solid rgba(255,235,165,0.55)',
                boxShadow: '0 14px 30px -10px rgba(143,100,30,0.6)',
                transition: 'all 0.25s ease',
                '&:hover': { background: goldButtonShine, transform: 'translateY(-2px)', boxShadow: '0 18px 38px -10px rgba(143,100,30,0.7)' },
              }}
            >
              Get Your Cash Offer
            </Button>
            <Button
              onClick={() => scrollToSection(stepRef)}
              sx={{
                color: GOLD_HIGHLIGHT,
                height: 54,
                px: 4.5,
                fontSize: '1rem',
                fontWeight: 700,
                borderRadius: '999px',
                textTransform: 'none',
                border: '1.5px solid rgba(239,213,138,0.55)',
                bgcolor: 'rgba(11,12,13,0.4)',
                backdropFilter: 'blur(8px)',
                '&:hover': { borderColor: GOLD_HIGHLIGHT, bgcolor: 'rgba(239,213,138,0.08)' },
              }}
            >
              How It Works
            </Button>
          </Box>

          {/* Stats */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            {stats.map((s, i) => (
              <Card key={i} sx={{ ...glassEffect, flex: { sm: '1 1 0%' }, minWidth: { xs: '100%', sm: 200 }, maxWidth: 280 }}>
                <CardContent sx={{ textAlign: 'center', py: 3 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.6rem', md: '2.1rem' }, mb: 0.5, background: goldText, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    {s.value}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#F0E9D6', fontWeight: 500 }}>{s.label}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;
