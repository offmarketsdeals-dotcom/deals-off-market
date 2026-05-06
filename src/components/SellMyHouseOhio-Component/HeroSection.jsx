import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent
} from '@mui/material';
import {
   
  Speed,
  CheckCircle,
  ArrowForward
} from '@mui/icons-material';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import heroBg from '../../assets/herosection.avif'; // Update path if needed
import timeIcon from '../../assets/time.svg';
import time1Icon from '../../assets/time2.svg';



const HeroSection = ({ stepRef, leadFormRef }) => {
  const glassEffect = {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '10px',
    px:"20%",

    
  };

  const scrollToSection = (ref) => {
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.3)',
          zIndex: 0
        }
      }}
    >
      {/* Decorative elements */}
      <Box sx={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: 'rgba(33, 150, 243, 0.2)',
        filter: 'blur(40px)',
        zIndex: 1
      }} />
      <Box sx={{
        position: 'absolute',
        bottom: '20%',
        right: '20%',
        width: 120,
        height: 120,
        borderRadius: '50%',
        background: 'rgba(33, 150, 243, 0.1)',
        filter: 'blur(60px)',
        zIndex: 1
      }} />

      <Container maxWidth={false} disableGutters sx={{ px: 0, position: 'relative', zIndex: 1 }}>
        <Box sx={{ textAlign: 'center', color: 'white', px: 2 }}>
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '1.5rem', sm: '2.5rem', md: '3.2rem', lg: '4.2rem' },
              fontWeight: 700,
              mb: 0.5,
              lineHeight: 1.1
            }}
          >
            Sell Your Ohio Property
          </Typography>

          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: '2rem', sm: '3rem', md: '4rem' },
              fontWeight: 700,
              color: '#60A5FA',
              mb: 2,
              lineHeight: 1.1
            }}
          >
            in 72 Hours
          </Typography>

          <Typography
            variant="h5"
            sx={{
              mb: 6,
              maxWidth: '700px',
              mx: 'auto',
              fontWeight: 400,
              fontSize: { xs: '1.2rem', md: '1.3rem' },
              color: 'rgba(255, 255, 255, 0.9)'
            }}
          >
            No agents. No fees. No hassle. Get a fair cash offer directly from our investment fund.
          </Typography>

          {/* Trust Badges - Flex Row with Spacing */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 3,
              justifyContent: 'center',
              flexWrap: 'wrap',
              mb: 6
            }}
          >
            {[
              {
                icon: <ShieldOutlinedIcon sx={{ color: '#60A5FA', fontSize: 36 ,fontWeight:300
                }} />,
                label: 'Licensed & Insured'
              },
              {
               icon: <img src={timeIcon} alt="Time Icon" style={{ width: 32, height: 32 ,    filter: 'invert(60%) sepia(63%) saturate(747%) hue-rotate(185deg) brightness(96%) contrast(89%)'
               }} />,
                
                label: '72-Hour Guarantee'
              },
              {
                     icon: <img src={time1Icon} alt="BBB Rating" style={{ width: 32, height: 32,    filter: 'invert(60%) sepia(63%) saturate(747%) hue-rotate(185deg) brightness(96%) contrast(89%)'
                     }} />,
                
                label: 'A+ BBB Rating'
              }
              
            ].map((item, index) => (
              <Box
                key={index}
                sx={{
                  flex: '1 1 0%',
                  minWidth: { xs: '100%', sm: '30%' }
                }}
              >
                <Card sx={{ ...glassEffect, height: '70px' }}>
                  <CardContent
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      
                    }}
                  >
                    {item.icon}
                    <Typography variant="body2" fontWeight={500} color="white">
                      {item.label}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Box>

          {/* Call-to-Action Buttons */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
              justifyContent: 'center',
              mb: 8
            }}
          >
            <Button
              variant="contained"
              size="medium"
              endIcon={<ArrowForward />}
              onClick={() => scrollToSection(leadFormRef)}
              sx={{
                bgcolor: '#2563EB',
                color: 'white',
                height:"50px",
               px:4,
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 8,
                textTransform: 'none',
                boxShadow: '0 8px 32px rgba(33, 150, 243, 0.3)',
                '&:hover': {
                  bgcolor: 'primary.dark',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 12px 40px rgba(33, 150, 243, 0.4)'
                },
                transition: 'all 0.3s ease'
              }}
            >
              Get Your Offer Now
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => scrollToSection(stepRef)}

              sx={{
                borderColor: 'white',
                color: 'white',
                height:"50px",
                px:4,
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 8,
                textTransform: 'none',
                borderWidth: 2,
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  borderWidth: 2
                }
              }}
            >
              How It Works
            </Button>
          </Box>

          {/* Statistics Cards - Flex layout with spacing */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 3,
              mt: 4,
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}
          >
            {[
              { value: '250+', label: 'Properties Purchased' },
              { value: '$50M+', label: 'Investment Capital' },
              { value: '98%', label: 'Seller Satisfaction' }
            ].map((item, index) => (
              <Box
                key={index}
                sx={{
                  flex: '1 1 0%',
                  minWidth: { xs: '100%', sm: '30%' }
                }}
              >
                <Card sx={{ ...glassEffect, height: '100%' }}>
                  <CardContent sx={{ textAlign: 'center', py: 4 }}>
                    <Typography
                      variant="h3"
                      sx={{
                        color: '#60A5FA',
                        fontWeight: 600,
                        mb: 1,
                        fontSize: { xs: '1.5rem', md: '2rem' }
                      }}
                    >
                      {item.value}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'white',
                        fontWeight: 500
                      }}
                    >
                      {item.label}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;
