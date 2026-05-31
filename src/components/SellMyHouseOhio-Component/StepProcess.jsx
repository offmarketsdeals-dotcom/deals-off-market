import React from "react";
import { Box, Typography, Card, CardContent, Container } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import AttachMoneyOutlinedIcon from "@mui/icons-material/AttachMoneyOutlined";

const INK = '#161616';
const MUTED = '#7C786E';

const ThreeStepProcess = () => {
  // Each step gets its own vibrant gradient so the "How It Works" flow feels
  // colourful & alive (client direction).
  const steps = [
    {
      number: '01',
      icon: <DescriptionOutlinedIcon sx={{ fontSize: 34, color: '#fff' }} />,
      title: 'Submit Your Property',
      description: 'Fill out our simple form with your property details and photos',
      from: '#10B981',
      to: '#059669',
    },
    {
      number: '02',
      icon: <LocalOfferOutlinedIcon sx={{ fontSize: 34, color: '#fff' }} />,
      title: 'Get Your Offer',
      description: 'Receive a fair cash offer within 24 hours, no obligations',
      from: '#F59E0B',
      to: '#B45309',
    },
    {
      number: '03',
      icon: <AttachMoneyOutlinedIcon sx={{ fontSize: 34, color: '#fff' }} />,
      title: 'Close & Get Paid',
      description: 'Choose your closing date and get paid quickly',
      from: '#6366F1',
      to: '#4338CA',
    },
  ];

  return (
    <Box
      sx={{
        py: { xs: 8, md: 11 },
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FBFAFF 100%)',
        backgroundImage: `
          radial-gradient(600px 400px at 100% 0%, rgba(245,158,11,0.07) 0%, transparent 60%),
          radial-gradient(600px 400px at 0% 100%, rgba(99,102,241,0.07) 0%, transparent 60%)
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
            background: 'linear-gradient(135deg, #10B981, #F59E0B, #6366F1)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          How It Works
        </Typography>
        <Typography align="center" sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 800, fontSize: { xs: '1.8rem', md: '2.6rem' }, color: INK, mb: 1 }}>
          Three Simple Steps to Sell
        </Typography>
        <Typography align="center" sx={{ color: MUTED, mb: 6, maxWidth: 560, mx: 'auto' }}>
          A fast, transparent way to sell your property
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3 }}>
          {steps.map((step, index) => (
            <Box key={index} sx={{ position: 'relative', flex: '1 1 300px', maxWidth: 360 }}>
              <Card
                sx={{
                  position: 'relative',
                  height: '100%',
                  borderRadius: '20px',
                  border: '1px solid rgba(0,0,0,0.06)',
                  boxShadow: '0 18px 40px -22px rgba(20,18,10,0.3)',
                  backgroundColor: '#fff',
                  textAlign: 'center',
                  p: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 4,
                    background: `linear-gradient(90deg, ${step.from}, ${step.to})`,
                  },
                  '&:hover': { transform: 'translateY(-6px)', boxShadow: `0 24px 48px ${step.from}33`, borderColor: `${step.from}55` },
                }}
              >
                <CardContent>
                  <Typography
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 22,
                      fontSize: '3.4rem',
                      fontWeight: 800,
                      fontFamily: '"Sora",sans-serif',
                      background: `linear-gradient(135deg, ${step.from}, ${step.to})`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      opacity: 0.25,
                    }}
                  >
                    {step.number}
                  </Typography>
                  <Box
                    sx={{
                      background: `linear-gradient(135deg, ${step.from} 0%, ${step.to} 100%)`,
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 3,
                      boxShadow: `0 12px 28px ${step.from}55`,
                    }}
                  >
                    {step.icon}
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '1.2rem', color: INK, mb: 1, fontFamily: '"Sora",sans-serif' }}>
                    {step.title}
                  </Typography>
                  <Typography sx={{ color: MUTED, fontSize: 14, lineHeight: 1.6 }}>{step.description}</Typography>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default ThreeStepProcess;
