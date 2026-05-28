import React from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const GOLD = '#B68A37';
const INK = '#161616';
const MUTED = '#7C786E';
const GREEN = '#7FA876';
const goldButtonShine =
  'linear-gradient(90deg, #6B4F1B 0%, #EFD58A 25%, #8C6920 50%, #F2DC92 75%, #6B4F1B 100%)';

const ProcessSection = () => {
  const propertyTypes = ['Single-family homes', 'Condominiums and townhouses'];
  const requirements = ['Located in Cleveland, Ohio and surrounding areas'];

  const scrollToForm = () => {
    document.getElementById('seller-lead-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const Panel = ({ icon, title, items }) => (
    <Box sx={{ flex: 1, backgroundColor: '#FBF8F0', border: '1px solid rgba(182,138,55,0.18)', p: 4, borderRadius: '16px', minWidth: { xs: '100%', md: 420 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>{icon}</Box>
      <Typography component="h3" sx={{ fontWeight: 700, color: INK, fontSize: '1.4rem', mb: 3 }}>{title}</Typography>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {items.map((t, i) => (
          <Box component="li" key={i} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <CheckCircleIcon sx={{ color: GREEN, mr: 2, fontSize: 20 }} />
            <Typography sx={{ color: '#3A3A3A' }}>{t}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ backgroundColor: '#fff', py: { xs: 6, md: 9 } }}>
      <Container maxWidth="lg">
        <Typography component="h2" align="center" sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 800, color: INK, mb: 2, fontSize: { xs: '1.6rem', md: '2rem' } }}>
          Properties We're Actively Purchasing in Ohio
        </Typography>
        <Typography align="center" sx={{ color: MUTED, mb: 6, maxWidth: 800, mx: 'auto', lineHeight: 1.6 }}>
          We specialize in purchasing residential properties directly from owners in the Cleveland area
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          <Panel icon={<HomeIcon sx={{ fontSize: 38, color: GOLD }} />} title="Property Types" items={propertyTypes} />
          <Panel icon={<BusinessIcon sx={{ fontSize: 38, color: GOLD }} />} title="Requirements" items={requirements} />
        </Box>

        <Box sx={{ mt: 5, display: 'flex', justifyContent: 'center' }}>
          <Button
            onClick={scrollToForm}
            sx={{
              background: goldButtonShine,
              color: '#1B1408',
              fontWeight: 700,
              fontSize: 14,
              py: 1.3,
              px: 4,
              borderRadius: '999px',
              textTransform: 'none',
              border: '1px solid rgba(255,235,165,0.55)',
              boxShadow: '0 12px 26px -10px rgba(143,100,30,0.55)',
              '&:hover': { background: goldButtonShine, transform: 'translateY(-1px)' },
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
