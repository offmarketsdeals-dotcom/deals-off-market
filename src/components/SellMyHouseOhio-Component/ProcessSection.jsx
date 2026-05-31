import React from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const INK = '#161616';
const MUTED = '#7C786E';

const ProcessSection = () => {
  const propertyTypes = ['Single-family homes', 'Condominiums and townhouses', 'Multi-family homes'];
  const requirements = ['Located in Cleveland, Ohio and surrounding areas'];

  const scrollToForm = () => {
    document.getElementById('seller-lead-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Each panel gets its own vibrant gradient identity so the section reads
  // colourful & alive (client direction) instead of flat gold.
  const Panel = ({ icon, title, items, from, to, check }) => (
    <Box
      sx={{
        flex: 1,
        position: 'relative',
        backgroundColor: '#fff',
        border: '1px solid rgba(0,0,0,0.06)',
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
          height: 4,
          background: `linear-gradient(90deg, ${from}, ${to})`,
        },
        '&:hover': { transform: 'translateY(-6px)', boxShadow: `0 24px 44px ${from}33`, borderColor: `${from}55` },
      }}
    >
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: '16px',
          background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2.5,
          boxShadow: `0 10px 24px ${from}55`,
        }}
      >
        {icon}
      </Box>
      <Typography component="h3" sx={{ fontWeight: 700, color: INK, fontSize: '1.4rem', mb: 3, fontFamily: '"Sora",sans-serif' }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {items.map((t, i) => (
          <Box component="li" key={i} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CheckCircleIcon sx={{ color: check, mr: 2, fontSize: 22 }} />
            <Typography sx={{ color: '#3A3A3A' }}>{t}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        py: { xs: 8, md: 11 },
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFF 100%)',
        backgroundImage: `
          radial-gradient(600px 400px at 0% 0%, rgba(16,185,129,0.06) 0%, transparent 60%),
          radial-gradient(600px 400px at 100% 100%, rgba(99,102,241,0.06) 0%, transparent 60%)
        `,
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
            background: 'linear-gradient(135deg, #10B981, #06B6D4, #6366F1)',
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
          We specialize in purchasing residential properties directly from owners in the Cleveland area
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          <Panel
            icon={<HomeIcon sx={{ fontSize: 32, color: '#fff' }} />}
            title="Property Types"
            items={propertyTypes}
            from="#10B981"
            to="#059669"
            check="#10B981"
          />
          <Panel
            icon={<BusinessIcon sx={{ fontSize: 32, color: '#fff' }} />}
            title="Requirements"
            items={requirements}
            from="#6366F1"
            to="#4338CA"
            check="#6366F1"
          />
        </Box>

        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={scrollToForm}
            sx={{
              background: 'linear-gradient(135deg, #F59E0B 0%, #F43F5E 100%)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 15,
              py: 1.5,
              px: 4.5,
              borderRadius: '999px',
              textTransform: 'none',
              boxShadow: '0 14px 30px rgba(244,63,94,0.4)',
              '&:hover': { background: 'linear-gradient(135deg, #F59E0B 0%, #F43F5E 100%)', transform: 'translateY(-2px)', boxShadow: '0 18px 38px rgba(244,63,94,0.5)' },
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
