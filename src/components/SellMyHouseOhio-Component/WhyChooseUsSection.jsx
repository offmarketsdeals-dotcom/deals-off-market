import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Container,
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import VerifiedIcon from '@mui/icons-material/Verified';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import img1 from '../../assets/img1.avif';
import img2 from '../../assets/img2.avif';
import img3 from '../../assets/img3.avif';
import img4 from '../../assets/img4.avif';

const cardData = [
  {
    img: img1,
    icon: <AccessTimeIcon sx={{ fontSize: 32, color: '#2563EB' }} />,
    title: 'Fast & Simple Process',
    desc: 'Complete everything online and close in just 72 hours',
  },
  {
    img: img2,
    icon: <AttachMoneyIcon sx={{ fontSize: 32, color: '#2563EB' }} />,
    title: 'Direct Buyers',
    desc: 'We are the actual buyers - no middlemen, no agents',
  },
  {
    img: img3,
    icon: <VerifiedIcon sx={{ fontSize: 32, color: '#2563EB' }} />,
    title: 'Guaranteed Deposit',
    desc: 'Non-refundable deposit within 72 hours',
  },
  {
    img: img4,
    icon: <AutoAwesomeIcon sx={{ fontSize: 32, color: '#2563EB' }} />,
    title: 'Zero Fees',
    desc: 'No commissions or hidden costs ',
  },
];

const WhyChooseUsSection = () => {
  return (
    <Box sx={{ backgroundColor: '#f9f9f9', py: 6 }}>
      <Container maxWidth="xl">
        <Typography
          variant="h4"
          align="center"
          fontWeight={700}
          mb={5}
          sx={{ color: '#0d0d0d' }}
        >
          Why Choose Ohio Direct Real Estate Fund?
        </Typography>

        {/* 4 Feature Cards */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 2.5,
          }}
        >
          {cardData.map((card, index) => (
            <Box
              key={index}
              sx={{
                flex: '1 1 calc(25% - 16px)',
                minWidth: '260px',
                maxWidth: '100%',
              }}
            >
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderRadius: 4,
                  boxShadow: 3,
                  textAlign: 'center',
                  overflow: 'hidden',
                  backgroundColor: 'white',
                  transition: 'transform 0.3s ease',
                }}
              >
                <Box sx={{ overflow: 'hidden', p: 2, pt: 2 }}>
                  <Box
                    component="img"
                    src={card.img}
                    alt={card.title}
                    sx={{
                      width: '100%',
                      height: 180,
                      objectFit: 'cover',
                      borderRadius: 2,
                      transition: 'transform 0.4s ease',
                      '&:hover': {
                        transform: 'scale(1.05)',
                      },
                    }}
                  />
                </Box>

                <CardContent sx={{ pt: 0 }}>
                  <Box
                    sx={{
                      backgroundColor: '#e3f2fd',
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={500}>
                    {card.title}
                  </Typography>
                  <Typography
                    color="text.secondary"
                    mt={1}
                    p={1}
                    height={50}
                    fontSize={14}
                  >
                    {card.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>

        {/* 3 Statistic Cards */}
        <Box
          sx={{
            mt: 8,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-around',
            gap: 2,
            textAlign: 'center',
          }}
        >
          {/* Card 1 */}
          <Card
            sx={{
              flex: '1 1 300px',
              maxWidth: 380,
              p: 4,
              borderRadius: 4,
              boxShadow: 3,
              backgroundColor: 'white',
            }}
          >
            <Typography variant="h4" fontWeight={600} color="#2F6AEC">
              100+
            </Typography>
            <Typography variant="body2" mt={1} color="text.secondary">
              Properties Purchased Since 2013
            </Typography>
          </Card>

          {/* Card 2 */}
          <Card
            sx={{
              flex: '1 1 300px',
              maxWidth: 380,
              p: 4,
              borderRadius: 4,
              boxShadow: 3,
              backgroundColor: 'white',
            }}
          >
            <Typography variant="h4" fontWeight={600} color="#2F6AEC">
              72hrs
            </Typography>
            <Typography variant="body2" mt={1} color="text.secondary">
              Average Closing Time
            </Typography>
          </Card>

          {/* Card 3 */}
          <Card
            sx={{
              flex: '1 1 400px',
              maxWidth: 380,
              p: 4,
              borderRadius: 4,
              boxShadow: 3,
              backgroundColor: 'white',
            }}
          >
            <Typography variant="h4" fontWeight={600} color="#2F6AEC">
              $50M+
            </Typography>
            <Typography variant="body2" mt={1} color="text.secondary">
              Investment Capital
            </Typography>
          </Card>
        </Box>
      </Container>
    </Box>
  );
};

export default WhyChooseUsSection;
