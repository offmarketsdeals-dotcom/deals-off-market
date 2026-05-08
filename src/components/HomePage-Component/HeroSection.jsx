import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { Search, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import herovideo from '../../assets/offmarket-video.mp4';

const GOLD_HIGHLIGHT = '#EFD58A';
const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';
const goldButtonShine = `linear-gradient(
  90deg,
  #6B4F1B 0%,
  #EFD58A 25%,
  #8C6920 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        position: 'relative',
        // Limited hero height — NOT full page
        minHeight: { xs: '560px', sm: '620px', md: '680px' },
        height: { xs: 'auto', md: '78vh' },
        maxHeight: { md: '820px' },
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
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
          poster=""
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

      {/* Dark + gradient overlay */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background:
            'linear-gradient(180deg, rgba(11, 12, 13, 0.7) 0%, rgba(20, 18, 10, 0.55) 40%, rgba(11, 12, 13, 0.85) 100%), radial-gradient(circle at 70% 20%, rgba(201, 161, 78, 0.15) 0%, transparent 60%)',
        }}
      />

      {/* Soft cream fade at the bottom — premium transition into next section */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: { xs: 90, md: 130 },
          zIndex: 1,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, transparent 0%, rgba(247, 243, 233, 0.6) 60%, rgba(247, 243, 233, 0.95) 100%)',
        }}
      />

      {/* Hero content */}
      <Container
        maxWidth="lg"
        sx={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          py: { xs: 6, md: 8 },
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: '0.75rem', sm: '0.82rem' },
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: GOLD_HIGHLIGHT,
            mb: { xs: 2, md: 2.5 },
            opacity: 0.85,
          }}
        >
          Cleveland's Premier Off-Market Network
        </Typography>

        <Typography
          component="h1"
          sx={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: { xs: '2.4rem', sm: '3.2rem', md: '4.2rem', lg: '5rem' },
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            mb: { xs: 2, md: 2.5 },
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
            fontSize: { xs: '1rem', md: '1.15rem' },
            maxWidth: 640,
            mx: 'auto',
            mb: { xs: 4, md: 5 },
            lineHeight: 1.6,
            fontWeight: 400,
          }}
        >
          Find under-market investment properties before they hit the public
          market — or get your deal in front of motivated buyers in minutes.
        </Typography>

        {/* Dual CTAs */}
        <Box
          sx={{
            display: 'flex',
            gap: { xs: 1.5, sm: 2 },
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
              py: 1.6,
              px: { xs: 3, sm: 4 },
              fontSize: { xs: '0.92rem', sm: '1rem' },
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
                boxShadow:
                  '0 18px 32px -8px rgba(143, 100, 30, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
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
              py: 1.6,
              px: { xs: 3, sm: 4 },
              fontSize: { xs: '0.92rem', sm: '1rem' },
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
                boxShadow: '0 12px 24px -8px rgba(0, 0, 0, 0.6)',
              },
            }}
          >
            Sell Your Deal
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;
