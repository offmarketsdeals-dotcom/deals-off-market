import React from 'react';
import { Box, Typography, Button, Container, Stack } from '@mui/material';
import { Crown, Send, Check, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_BODY = '#3A3A3A';
const INK_MUTED = '#7C786E';
const GOLD_HIGHLIGHT = '#EFD58A';
const GOLD_BRIGHT = '#D9B45F';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const FORM_DARK_1 = '#2A2B2D';
const FORM_DARK_2 = '#171819';
const FORM_DARK_3 = '#0B0C0D';

const formGradient = `linear-gradient(180deg, ${FORM_DARK_1} 0%, ${FORM_DARK_2} 60%, ${FORM_DARK_3} 100%)`;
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

const Bullet = ({ children, dark }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, mb: 1.5 }}>
    <Box
      sx={{
        flexShrink: 0,
        mt: 0.4,
        width: 22,
        height: 22,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: dark
          ? 'rgba(239, 213, 138, 0.15)'
          : 'rgba(123, 90, 31, 0.1)',
        border: dark
          ? '1px solid rgba(239, 213, 138, 0.3)'
          : '1px solid rgba(123, 90, 31, 0.18)',
        color: dark ? GOLD_HIGHLIGHT : GOLD_DEEP,
      }}
    >
      <Check size={13} strokeWidth={3} />
    </Box>
    <Typography
      sx={{
        fontSize: '0.95rem',
        lineHeight: 1.55,
        color: dark ? 'rgba(240, 233, 214, 0.85)' : INK_BODY,
        fontWeight: 500,
      }}
    >
      {children}
    </Typography>
  </Box>
);

const DualAudienceSection = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        bgcolor: PAGE_BG,
        py: { xs: 6, md: 10 },
        position: 'relative',
        backgroundImage:
          'radial-gradient(800px 400px at 20% 100%, rgba(201, 161, 78, 0.08) 0%, transparent 70%), radial-gradient(800px 400px at 80% 0%, rgba(123, 90, 31, 0.05) 0%, transparent 70%)',
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: { xs: 5, md: 7 } }}>
          <Typography
            sx={{
              fontSize: { xs: '0.78rem', md: '0.85rem' },
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: GOLD,
              mb: 1.5,
            }}
          >
            One Platform · Two Sides
          </Typography>
          <Typography
            sx={{
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: { xs: '2rem', md: '2.8rem' },
              lineHeight: 1.1,
              background: goldText,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              mb: 1.5,
              letterSpacing: '-0.015em',
            }}
          >
            Find Deals. Sell Faster. Close More.
          </Typography>
          <Typography
            sx={{
              color: INK_MUTED,
              fontSize: { xs: '0.95rem', md: '1.05rem' },
              maxWidth: 620,
              mx: 'auto',
              lineHeight: 1.65,
            }}
          >
            Whether you're buying off-market deals or selling them, you're in
            the right place.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: { xs: 3, md: 4 },
            alignItems: 'stretch',
          }}
        >
          {/* FOR BUYERS — VIP card with stronger emphasis per client final feedback */}
          <Box
            sx={{
              position: 'relative',
              p: { xs: 3.5, sm: 4.5 },
              borderRadius: '18px',
              bgcolor: 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(8px)',
              border: '2px solid rgba(182, 138, 55, 0.55)',
              boxShadow:
                '0 30px 60px -18px rgba(123, 90, 31, 0.4), 0 12px 28px -10px rgba(143, 100, 30, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
              transition: 'all 0.35s ease',
              display: 'flex',
              flexDirection: 'column',
              '&::before': {
                content: '""',
                position: 'absolute',
                inset: -3,
                borderRadius: '20px',
                background:
                  'linear-gradient(135deg, rgba(239, 213, 138, 0.45) 0%, rgba(201, 161, 78, 0.2) 50%, rgba(239, 213, 138, 0.4) 100%)',
                zIndex: -1,
                filter: 'blur(8px)',
                opacity: 0.85,
              },
              '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow:
                  '0 40px 70px -18px rgba(123, 90, 31, 0.5), 0 16px 36px -10px rgba(143, 100, 30, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
                borderColor: 'rgba(182, 138, 55, 0.75)',
              },
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                alignItems: 'center',
                gap: 0.75,
                px: 1.75,
                py: 0.75,
                mb: 2.5,
                borderRadius: '999px',
                bgcolor: 'rgba(182, 138, 55, 0.12)',
                border: '1px solid rgba(182, 138, 55, 0.3)',
                color: GOLD_DEEP,
              }}
            >
              <Crown size={14} strokeWidth={2.2} />
              <Typography
                sx={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                }}
              >
                For Buyers
              </Typography>
            </Box>

            <Typography
              sx={{
                fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                fontWeight: 700,
                fontSize: { xs: '1.6rem', md: '1.85rem' },
                color: INK_HEADING,
                lineHeight: 1.15,
                mb: 1,
              }}
            >
              Get exclusive deals before anyone else.
            </Typography>
            <Typography
              sx={{
                color: INK_MUTED,
                fontSize: '0.95rem',
                lineHeight: 1.6,
                mb: 3,
              }}
            >
              Join the VIP buyer list and get matching off-market properties
              sent straight to your inbox.
            </Typography>

            <Stack sx={{ mb: 3.5, flexGrow: 1 }}>
              <Bullet>Exclusive off-market deals</Bullet>
              <Bullet>Deals delivered straight to your inbox</Bullet>
              <Bullet>Early access — before properties go public</Bullet>
            </Stack>

            <Button
              onClick={() => navigate('/signup')}
              endIcon={<ArrowRight size={18} strokeWidth={2.2} />}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                py: 1.6,
                fontSize: '0.98rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'none',
                color: '#1B1408',
                background: goldButtonShine,
                borderRadius: '999px',
                border: '1px solid rgba(255, 235, 165, 0.55)',
                boxShadow:
                  '0 12px 24px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                transition: 'all 0.25s ease',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: '-50%',
                  width: '40%',
                  height: '100%',
                  background:
                    'linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.35) 50%, transparent 100%)',
                  transform: 'skewX(-20deg)',
                  transition: 'left 0.7s ease',
                },
                '&:hover': {
                  background: goldButtonShine,
                  transform: 'translateY(-1px)',
                  '&::after': { left: '120%' },
                },
              }}
            >
              Join VIP Buyer List
            </Button>
          </Box>

          {/* FOR SELLERS — dark card */}
          <Box
            sx={{
              position: 'relative',
              p: { xs: 3.5, sm: 4.5 },
              borderRadius: '18px',
              background: formGradient,
              boxShadow:
                '0 30px 60px -20px rgba(20, 18, 10, 0.55), 0 12px 30px -10px rgba(20, 18, 10, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
              transition: 'all 0.35s ease',
              display: 'flex',
              flexDirection: 'column',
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
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow:
                  '0 36px 70px -20px rgba(20, 18, 10, 0.65), 0 16px 38px -10px rgba(20, 18, 10, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
              },
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                alignItems: 'center',
                gap: 0.75,
                px: 1.75,
                py: 0.75,
                mb: 2.5,
                borderRadius: '999px',
                bgcolor: 'rgba(239, 213, 138, 0.1)',
                border: '1px solid rgba(239, 213, 138, 0.3)',
                color: GOLD_HIGHLIGHT,
                position: 'relative',
                zIndex: 1,
              }}
            >
              <Send size={14} strokeWidth={2.2} />
              <Typography
                sx={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                }}
              >
                For Sellers
              </Typography>
            </Box>

            <Typography
              sx={{
                fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
                fontWeight: 700,
                fontSize: { xs: '1.6rem', md: '1.85rem' },
                color: '#fff',
                lineHeight: 1.15,
                mb: 1,
                position: 'relative',
                zIndex: 1,
              }}
            >
              Sell faster — straight to motivated buyers.
            </Typography>
            <Typography
              sx={{
                color: 'rgba(240, 233, 214, 0.65)',
                fontSize: '0.95rem',
                lineHeight: 1.6,
                mb: 3,
                position: 'relative',
                zIndex: 1,
              }}
            >
              Skip the agents. Submit your deal and our network takes it
              from there.
            </Typography>

            <Stack sx={{ mb: 3.5, flexGrow: 1, position: 'relative', zIndex: 1 }}>
              <Bullet dark>Get real buyers instantly</Bullet>
              <Bullet dark>Receive inquiries within hours</Bullet>
              <Bullet dark>Sell faster — no agents, no fees</Bullet>
            </Stack>

            <Button
              onClick={() => navigate('/sell-my-house-ohio')}
              endIcon={<ArrowRight size={18} strokeWidth={2.2} />}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                py: 1.6,
                fontSize: '0.98rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'none',
                color: '#1B1408',
                background: goldButtonShine,
                borderRadius: '999px',
                border: '1px solid rgba(255, 235, 165, 0.55)',
                boxShadow:
                  '0 12px 24px -8px rgba(143, 100, 30, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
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
                    'linear-gradient(120deg, transparent 0%, rgba(255, 255, 255, 0.35) 50%, transparent 100%)',
                  transform: 'skewX(-20deg)',
                  transition: 'left 0.7s ease',
                },
                '&:hover': {
                  background: goldButtonShine,
                  transform: 'translateY(-1px)',
                  '&::after': { left: '120%' },
                },
              }}
            >
              Submit Your Deal
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default DualAudienceSection;
