import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { Search, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import herovideo from '../../assets/offmarket-video.mp4';
import HeroSearchForm from './HeroSearchForm';

const NAV_HEIGHT = 76;
const GOLD_HIGHLIGHT = '#EFD58A';
const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine = `linear-gradient(
  90deg,
  #8C6920 0%,
  #F5DC9A 25%,
  #B68A37 50%,
  #F5DC9A 75%,
  #8C6920 100%
)`;

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        position: 'relative',
        // Fits first viewport exactly (after navbar) — no scrolling required to see search bar
        height: { xs: 'auto', md: `calc(100vh - ${NAV_HEIGHT}px)` },
        minHeight: { xs: 640, md: 620 },
        maxHeight: { md: 880 },
        color: 'white',
        display: 'flex',
        alignItems: 'stretch',
        overflow: 'hidden',
      }}
    >
      {/* Background Video */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
        }}
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          <source src={herovideo} type="video/mp4" />
        </video>
      </Box>

      {/* Dark + gradient overlay for readability */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background:
            'linear-gradient(180deg, rgba(11, 12, 13, 0.7) 0%, rgba(20, 18, 10, 0.5) 40%, rgba(11, 12, 13, 0.85) 100%), radial-gradient(circle at 70% 20%, rgba(201, 161, 78, 0.15) 0%, transparent 60%)',
        }}
      />

      {/* Soft cream fade at the very bottom — premium transition */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 100,
          zIndex: 1,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, transparent 0%, rgba(247, 243, 233, 0.4) 70%, rgba(247, 243, 233, 0.85) 100%)',
        }}
      />

      {/* Hero content — vertically arranged, fits in viewport */}
      <Container
        maxWidth="lg"
        sx={{
          position: 'relative',
          zIndex: 2,
          py: { xs: 5, md: 6 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          flex: 1,
        }}
      >
        {/* Top — eyebrow + headline + CTAs (vertically centered as a group) */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '0.7rem', sm: '0.8rem' },
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: GOLD_HIGHLIGHT,
              mb: { xs: 1.5, md: 2 },
              opacity: 0.85,
            }}
          >
            Cleveland's Premier Off-Market Network
          </Typography>

          <Typography
            component="h1"
            sx={{
              // FINAL: hero stays on Sora (client-approved). Do NOT switch
              // back to Playfair even if a feedback doc suggests it — user
              // has overridden that. !important guards against linters /
              // sweep edits that try to revert.
              fontFamily:
                '"Sora", "Inter", -apple-system, system-ui, sans-serif !important',
              fontStyle: 'normal !important',
              fontWeight: 800,
              fontSize: { xs: '2.1rem', sm: '2.9rem', md: '3.7rem', lg: '4.5rem' },
              lineHeight: 1.04,
              letterSpacing: '-0.035em',
              mb: { xs: 1.75, md: 2.25 },
              background: goldText,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
            }}
          >
            Buy &amp; Sell Off-Market Deals
            <br />
            All in One Place
          </Typography>

          <Typography
            sx={{
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: { xs: '0.92rem', md: '1.05rem' },
              maxWidth: 600,
              mb: { xs: 3, md: 3.5 },
              lineHeight: 1.55,
              fontWeight: 400,
            }}
          >
            Find under-market investment properties before they hit the public
            market — or get your deal in front of motivated buyers in minutes.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: { xs: 1.25, sm: 1.75 },
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <Button
              onClick={() => navigate('/search')}
              startIcon={<Search size={18} strokeWidth={2.2} />}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                py: 1.4,
                px: { xs: 2.75, sm: 3.5 },
                fontSize: { xs: '0.88rem', sm: '0.95rem' },
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'none',
                color: '#1B1408',
                background: goldButtonShine,
                borderRadius: '999px',
                border: '1px solid rgba(255, 235, 165, 0.55)',
                boxShadow:
                  '0 14px 28px -10px rgba(143, 100, 30, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                transition: 'all 0.3s ease',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: '-50%',
                  width: '40%',
                  height: '100%',
                  background:
                    'linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%)',
                  transform: 'skewX(-20deg)',
                  transition: 'left 0.7s ease',
                },
                '&:hover': {
                  background: goldButtonShine,
                  transform: 'translateY(-2px)',
                  '&::after': { left: '120%' },
                },
              }}
            >
              Search Deals
            </Button>

            <Button
              onClick={() => navigate('/sell-my-house-ohio')}
              startIcon={<Send size={18} strokeWidth={2.2} />}
              sx={{
                py: 1.4,
                px: { xs: 2.75, sm: 3.5 },
                fontSize: { xs: '0.88rem', sm: '0.95rem' },
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'none',
                color: GOLD_HIGHLIGHT,
                bgcolor: 'rgba(11, 12, 13, 0.55)',
                backdropFilter: 'blur(8px)',
                border: '1.5px solid rgba(239, 213, 138, 0.55)',
                borderRadius: '999px',
                boxShadow: '0 8px 20px -8px rgba(0, 0, 0, 0.5)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  bgcolor: 'rgba(11, 12, 13, 0.75)',
                  color: '#FFF',
                  borderColor: GOLD_HIGHLIGHT,
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Sell Your Deal
            </Button>
          </Box>
        </Box>

        {/* Bottom — search bar, INSIDE hero, on top of video */}
        <Box sx={{ width: '100%', mt: { xs: 3, md: 4 } }}>
          <HeroSearchForm />
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;
