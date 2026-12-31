import React from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// Premium black + gold + cream (matches /contact). Consistent gold accent.
const GOLD = '#C9A14E';
const GOLD_LIGHT = '#EFD58A';
const GOLD_DEEP = '#8C6920';
const INK = '#161616';
const MUTED = '#7C786E';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const ProcessSection = () => {
  const propertyTypes = [
    'Single-family homes',
    'Multi-family homes',
    'Condominiums and townhouses',
    'Apartment buildings',
    'Buildings',
  ];
  // We buy across Ohio — major markets the client actively purchases in.
  const ohioCities = [
    'Cleveland',
    'Columbus',
    'Cincinnati',
    'Toledo',
    'Akron',
    'Dayton',
    'Canton',
    'Youngstown',
    'Lorain',
    'Parma',
    'Newark',
    'Elyria',
  ];

  const scrollToForm = () => {
    document.getElementById('seller-lead-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const Panel = ({ icon, title, items, chips }) => (
    <Box
      sx={{
        flex: 1,
        position: 'relative',
        backgroundColor: '#fff',
        border: '1px solid rgba(201,161,78,0.18)',
        p: 4,
        borderRadius: '20px',
        minWidth: { xs: '100%', md: 420 },
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${GOLD_LIGHT}, ${GOLD}, ${GOLD_DEEP})`,
        },
        '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 24px 44px rgba(201,161,78,0.20)', borderColor: `${GOLD}66` },
      }}
    >
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '16px',
          background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_DEEP} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2.5,
          boxShadow: '0 10px 24px rgba(201,161,78,0.35)',
        }}
      >
        {icon}
      </Box>
      <Typography component="h3" sx={{ fontWeight: 700, color: INK, fontSize: '1.4rem', mb: 3, fontFamily: '"Sora",sans-serif' }}>
        {title}
      </Typography>

      {chips ? (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
          {chips.map((c, i) => (
            <Box
              key={i}
              sx={{
                px: 1.6,
                py: 0.7,
                borderRadius: '999px',
                backgroundColor: 'rgba(201,161,78,0.10)',
                border: '1px solid rgba(201,161,78,0.30)',
                color: GOLD_DEEP,
                fontWeight: 600,
                fontSize: '0.86rem',
                lineHeight: 1.2,
              }}
            >
              {c}
            </Box>
          ))}
          {/* Closing pill — emphasised gold fill */}
          <Box
            sx={{
              px: 1.6,
              py: 0.7,
              borderRadius: '999px',
              background: `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_DEEP} 100%)`,
              color: '#1B1408',
              fontWeight: 700,
              fontSize: '0.86rem',
              lineHeight: 1.2,
            }}
          >
            And Surrounding Areas
          </Box>
        </Box>
      ) : (
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {items.map((t, i) => (
            <Box component="li" key={i} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CheckCircleIcon sx={{ color: GOLD, mr: 2, fontSize: 22 }} />
              <Typography sx={{ color: '#3A3A3A' }}>{t}</Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );

  return (
    <Box
      sx={{
        py: { xs: 8, md: 11 },
        background: 'linear-gradient(180deg, #F7F3E9 0%, #FFFFFF 100%)',
      }}
    >
      <Container maxWidth="lg">
        <Typography
          align="center"
          sx={{
            fontSize: '0.85rem',
            fontWeight: 800,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            mb: 1.5,
            background: goldText,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          What We Buy
        </Typography>
        <Typography component="h2" align="center" sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 800, color: INK, mb: 2, fontSize: { xs: '1.8rem', md: '2.6rem' } }}>
          Properties We're Actively Purchasing in Ohio
        </Typography>
        <Typography align="center" sx={{ color: MUTED, mb: 6, maxWidth: 800, mx: 'auto', lineHeight: 1.6 }}>
          We specialize in purchasing residential properties directly from owners across Ohio
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          <Panel
            icon={<HomeIcon sx={{ fontSize: 32, color: '#fff' }} />}
            title="Property Types"
            items={propertyTypes}
          />
          <Panel
            icon={<BusinessIcon sx={{ fontSize: 32, color: '#fff' }} />}
            title="Buying Properties Anywhere in Ohio"
            chips={ohioCities}
          />
        </Box>

        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={scrollToForm}
            sx={{
              background: 'linear-gradient(90deg, #B88932 0%, #D9B65E 25%, #F5DF9B 50%, #D9B65E 75%, #B88932 100%)',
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
            Check if your property qualifies
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default ProcessSection;
