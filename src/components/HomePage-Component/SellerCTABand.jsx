import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { Send, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FORM_DARK_1 = '#2A2B2D';
const FORM_DARK_2 = '#171819';
const FORM_DARK_3 = '#0B0C0D';
const GOLD_HIGHLIGHT = '#EFD58A';

const formGradient = `linear-gradient(180deg, ${FORM_DARK_1} 0%, ${FORM_DARK_2} 60%, ${FORM_DARK_3} 100%)`;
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

const SellerCTABand = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ bgcolor: '#F7F3E9', py: { xs: 5, md: 8 } }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            position: 'relative',
            borderRadius: '18px',
            background: formGradient,
            p: { xs: 3.5, sm: 5, md: 6 },
            boxShadow:
              '0 30px 60px -20px rgba(20, 18, 10, 0.55), 0 12px 30px -10px rgba(20, 18, 10, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: { xs: 3, md: 4 },
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              padding: '1px',
              background:
                'linear-gradient(160deg, rgba(239, 213, 138, 0.55) 0%, rgba(201, 161, 78, 0.18) 25%, transparent 55%, rgba(201, 161, 78, 0.1) 80%, rgba(239, 213, 138, 0.4) 100%)',
              WebkitMask:
                'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              pointerEvents: 'none',
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              right: -120,
              top: -120,
              width: 320,
              height: 320,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(239, 213, 138, 0.18) 0%, transparent 70%)',
              pointerEvents: 'none',
            },
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 720 }}>
            <Typography
              sx={{
                fontSize: { xs: '0.78rem', md: '0.85rem' },
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: GOLD_HIGHLIGHT,
                opacity: 0.85,
                mb: 1.25,
              }}
            >
              Got a Deal?
            </Typography>
            <Typography
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: { xs: '1.85rem', md: '2.4rem' },
                lineHeight: 1.1,
                background: goldText,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                mb: 1.25,
              }}
            >
              Want to sell a deal like this?
            </Typography>
            <Typography
              sx={{
                color: 'rgba(240, 233, 214, 0.7)',
                fontSize: { xs: '0.95rem', md: '1.05rem' },
                lineHeight: 1.6,
              }}
            >
              Submit your property in minutes and we'll get it in front of
              motivated investors today.
            </Typography>
          </Box>

          <Button
            onClick={() => navigate('/sell-my-house-ohio')}
            startIcon={<Send size={18} strokeWidth={2.2} />}
            endIcon={<ArrowRight size={18} strokeWidth={2.2} />}
            sx={{
              position: 'relative',
              overflow: 'hidden',
              flexShrink: 0,
              py: 1.7,
              px: { xs: 3, md: 4 },
              fontSize: { xs: '0.95rem', md: '1.02rem' },
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'none',
              color: '#1B1408',
              background: goldButtonShine,
              borderRadius: '999px',
              border: '1px solid rgba(255, 235, 165, 0.55)',
              boxShadow:
                '0 14px 28px -10px rgba(143, 100, 30, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
              transition: 'all 0.25s ease',
              zIndex: 1,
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
            Submit Your Deal
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default SellerCTABand;
