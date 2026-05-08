import React from 'react';
import { Box, Typography, Stack, Button, Container } from '@mui/material';
import { ArrowRight, Mail, Phone } from 'lucide-react';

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

const ExpertCard = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 6 } }}>
      <Box
        sx={{
          position: 'relative',
          borderRadius: '18px',
          background: formGradient,
          p: { xs: 3.5, sm: 4.5, md: 5 },
          boxShadow:
            '0 30px 60px -20px rgba(20, 18, 10, 0.5), 0 12px 30px -10px rgba(20, 18, 10, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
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
            right: -100,
            top: -100,
            width: 280,
            height: 280,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(239, 213, 138, 0.18) 0%, transparent 70%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 600 }}>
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
            One-on-One Help
          </Typography>
          <Typography
            sx={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 700,
              fontSize: { xs: '1.65rem', md: '2rem' },
              lineHeight: 1.1,
              background: goldText,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              mb: 1.25,
            }}
          >
            Need Help? Talk to an Expert.
          </Typography>
          <Typography
            sx={{
              color: 'rgba(240, 233, 214, 0.7)',
              fontSize: { xs: '0.92rem', md: '1rem' },
              lineHeight: 1.6,
            }}
          >
            Connect with a specialist for tailored deal sourcing, evaluation, and
            close-out support.
          </Typography>
        </Box>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ position: 'relative', zIndex: 1, flexShrink: 0 }}
        >
          <Button
            component="a"
            href="mailto:sales@dealsoffmarket.com"
            startIcon={<Mail size={16} strokeWidth={2.2} />}
            endIcon={<ArrowRight size={16} strokeWidth={2.2} />}
            sx={{
              py: 1.4,
              px: 2.75,
              fontSize: '0.9rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'none',
              color: GOLD_HIGHLIGHT,
              bgcolor: 'transparent',
              border: '1.5px solid rgba(239, 213, 138, 0.5)',
              borderRadius: '999px',
              transition: 'all 0.25s ease',
              '&:hover': {
                bgcolor: 'rgba(239, 213, 138, 0.08)',
                borderColor: GOLD_HIGHLIGHT,
                color: '#fff',
              },
            }}
          >
            Email Us
          </Button>
          <Button
            component="a"
            href="tel:+19208518585"
            startIcon={<Phone size={16} strokeWidth={2.2} />}
            sx={{
              py: 1.4,
              px: 2.75,
              fontSize: '0.9rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'none',
              color: '#1B1408',
              background: goldButtonShine,
              borderRadius: '999px',
              border: '1px solid rgba(255, 235, 165, 0.55)',
              boxShadow:
                '0 10px 22px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
              transition: 'all 0.25s ease',
              whiteSpace: 'nowrap',
              '&:hover': {
                background: goldButtonShine,
                transform: 'translateY(-1px)',
              },
            }}
          >
            Call Now
          </Button>
        </Stack>
      </Box>
    </Container>
  );
};

export default ExpertCard;
