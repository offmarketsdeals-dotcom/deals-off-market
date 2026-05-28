import React from 'react';
import { Box, Typography, Card, CardContent, Container } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import VerifiedIcon from '@mui/icons-material/Verified';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import img1 from '../../assets/img1.avif';
import img2 from '../../assets/img2.avif';
import img3 from '../../assets/img3.avif';
import img4 from '../../assets/img4.avif';

const GOLD = '#B68A37';
const INK = '#161616';
const MUTED = '#7C786E';
const CREAM = '#F7F3E9';
const goldText = 'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const cardData = [
  { img: img1, icon: <AccessTimeIcon sx={{ fontSize: 30, color: GOLD }} />, title: 'Fast & Simple Process', desc: 'Complete everything online and close in just 72 hours' },
  { img: img2, icon: <AttachMoneyIcon sx={{ fontSize: 30, color: GOLD }} />, title: 'Direct Buyers', desc: 'We are the actual buyers - no middlemen, no agents' },
  { img: img3, icon: <VerifiedIcon sx={{ fontSize: 30, color: GOLD }} />, title: 'Guaranteed Deposit', desc: 'Non-refundable deposit within 72 hours' },
  { img: img4, icon: <AutoAwesomeIcon sx={{ fontSize: 30, color: GOLD }} />, title: 'Zero Fees', desc: 'No commissions or hidden costs' },
];

const stats = [
  { value: '100+', label: 'Properties Purchased Since 2013' },
  { value: '72hrs', label: 'Average Closing Time' },
  { value: '$50M+', label: 'Investment Capital' },
];

const WhyChooseUsSection = () => {
  return (
    <Box sx={{ backgroundColor: CREAM, py: { xs: 6, md: 9 } }}>
      <Container maxWidth="xl">
        <Typography align="center" sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 800, fontSize: { xs: '1.6rem', md: '2.2rem' }, color: INK, mb: 1 }}>
          Why Sellers Choose Us
        </Typography>
        <Typography align="center" sx={{ color: MUTED, mb: 5, maxWidth: 620, mx: 'auto' }}>
          A direct, transparent way to sell your off-market property — fast.
        </Typography>

        {/* Feature cards */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2.5 }}>
          {cardData.map((card, index) => (
            <Box key={index} sx={{ flex: '1 1 calc(25% - 20px)', minWidth: 250, maxWidth: 360 }}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '16px',
                  border: '1px solid rgba(182,138,55,0.18)',
                  boxShadow: '0 18px 40px -22px rgba(20,18,10,0.4)',
                  textAlign: 'center',
                  overflow: 'hidden',
                  backgroundColor: '#fff',
                  transition: 'transform 0.3s ease',
                  '&:hover': { transform: 'translateY(-4px)' },
                }}
              >
                <Box sx={{ p: 2 }}>
                  <Box component="img" src={card.img} alt={card.title} sx={{ width: '100%', height: 170, objectFit: 'cover', borderRadius: '12px' }} />
                </Box>
                <CardContent sx={{ pt: 0 }}>
                  <Box sx={{ background: 'rgba(182,138,55,0.12)', border: '1px solid rgba(182,138,55,0.3)', width: 56, height: 56, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2 }}>
                    {card.icon}
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: INK }}>{card.title}</Typography>
                  <Typography sx={{ color: MUTED, mt: 1, fontSize: 14, minHeight: 44 }}>{card.desc}</Typography>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>

        {/* Stat cards */}
        <Box sx={{ mt: 7, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2.5 }}>
          {stats.map((s, i) => (
            <Card key={i} sx={{ flex: '1 1 300px', maxWidth: 380, p: 4, borderRadius: '16px', border: '1px solid rgba(182,138,55,0.18)', boxShadow: '0 18px 40px -22px rgba(20,18,10,0.4)', backgroundColor: '#fff', textAlign: 'center' }}>
              <Typography sx={{ fontWeight: 800, fontSize: '2.2rem', background: goldText, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{s.value}</Typography>
              <Typography sx={{ mt: 1, color: MUTED }}>{s.label}</Typography>
            </Card>
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default WhyChooseUsSection;
