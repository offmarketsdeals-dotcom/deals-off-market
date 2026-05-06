import React from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const ProcessSection = () => {
  const propertyTypes = [
    'Single-family homes',
    'Condominiums and townhouses',
  ];

  const requirements = [
    'Located in Cleveland, Ohio and surrounding areas',
  ];

  return (
    <Box sx={{ backgroundColor: '#fff', py: 8,  }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Typography
          variant="h3"
          component="h2"
          sx={{
            fontWeight: 'bold',
            color: '#000',
            mb: 2,
            fontSize: { xs: '2rem', md: '1.9rem' },
            textAlign: 'center',
          }}
        >
          Properties We're Actively Purchasing in Ohio
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: '#6c757d',
            mb: 6,
            maxWidth: '800px',
            mx: 'auto',
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          We specialize in purchasing residential properties directly from owners in the Cleveland area
        </Typography>

        {/* Flex Layout */}
        <Box
          sx={{
            display: 'flex',
            justifyContent:"space-between",
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            mx:-6,
          }}
        >
          {/* Left Box */}
          <Box
            sx={{
              flex: 1,
              backgroundColor: '#F9FAFB',
              p: 4,
              borderRadius: 2,
              minWidth:"500px"
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <HomeIcon sx={{ fontSize: 40, color: '#2563EB', mr: 2 }} />
            </Box>
            <Typography
              variant="h4"
              component="h3"
              sx={{
                fontWeight: 500,
                color: '#000',
                fontSize: '1.5rem',
                mb: 3,
              }}
            >
              Property Types
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {propertyTypes.map((type, index) => (
                <Box
                  component="li"
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    mb: 2,
                  }}
                >
                  <CheckCircleIcon
                    sx={{ color: '#28a745', mr: 2, fontSize: 20 }}
                  />
                  <Typography variant="body1" sx={{ color: '#495057' }}>
                    {type}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Right Box */}
          <Box
            sx={{
              flex: 1,
              backgroundColor: '#F9FAFB',
              p: 4,
              borderRadius: 2,
              minWidth:"500px"
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BusinessIcon sx={{ fontSize: 40, color: '#2563EB', mr: 2 }} />
            </Box>
            <Typography
              variant="h4"
              component="h3"
              sx={{
                fontWeight: 500,
                color: '#000',
                fontSize: '1.5rem',
                mb: 3,
              }}
            >
              Requirements
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {requirements.map((req, index) => (
                <Box
                  component="li"
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    mb: 2,
                  }}
                >
                  <CheckCircleIcon
                    sx={{ color: '#28a745', mr: 2, fontSize: 20 }}
                  />
                  <Typography variant="body1" sx={{ color: '#495057' }}>
                    {req}
                  </Typography>
                </Box>
              ))}
            </Box>
          
          </Box>
          
        </Box>
        <Box sx={{my:4,backgroundColor:"#fff", display:"flex", justifyContent:"center", alignItems:"center"}}>

<Button sx={{minWidth:"100px", backgroundColor:"#2563EB", color:"#fff",fontSize:13,p:1,px:3}}> Check if  your property qualifies </Button>
</Box>
      </Container>
    </Box>
  );
};

export default ProcessSection;
