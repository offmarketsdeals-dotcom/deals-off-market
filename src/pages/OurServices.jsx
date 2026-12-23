import React from 'react';
import { Box, Container, Typography, Stack, Button, Paper, Divider } from '@mui/material';
import { Search, Home, Handshake } from '@mui/icons-material';
import Navbar from '../layouts/Navbar';
import { useNavigate } from 'react-router-dom';

const OurServices = () => {
  document.title = "Our Services";
  const navigate = useNavigate();

  const handleJoinInvestorList = () => {
    // Navigate to home page with state to scroll to subscription section
    navigate('/', { state: { scrollTo: 'subscribe-section' } });
  };

  const handleRequestCashOffer = () => {
    // Navigate to contact page
    navigate('/contact');
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ background: '#fff', borderRadius: 2, p: { xs: 2, sm: 4 }, boxShadow: 2 }}>
          <Typography variant="h3" fontWeight={700} gutterBottom align="center" sx={{ mb: 4 }}>
            Our Services
          </Typography>
          
          <Typography variant="h6" color="text.secondary" align="center" sx={{ mb: 6, maxWidth: '800px', mx: 'auto' }}>
            At Deals Off Market, we specialize in connecting serious real estate investors with high-potential, below-market properties — and helping motivated sellers close fast, hassle-free deals. Here's what we offer:
          </Typography>

          <Stack spacing={4}>
            {/* Off-Market Property Listings */}
            <Paper elevation={2} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 2 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="flex-start">
                <Box sx={{ 
                  background: 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)', 
                  borderRadius: '50%', 
                  p: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  minWidth: '60px',
                  height: '60px'
                }}>
                  <Search sx={{ color: '#fff', fontSize: '2rem' }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" fontWeight={600} gutterBottom>
                    🔍 Off-Market Property Listings
                  </Typography>
                  <Typography variant="body1" color="text.secondary" paragraph>
                    We source exclusive real estate opportunities that are not listed on the MLS, giving our investors early access to deeply discounted homes with strong ROI potential.
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    → Single-family homes, multi-units, fix-and-flips, rental-ready deals.
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    → Updated regularly with comps, rent data & cap rate analysis.
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            {/* Sell Your Home Fast */}
            <Paper elevation={2} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 2 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="flex-start">
                <Box sx={{ 
                  background: 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)', 
                  borderRadius: '50%', 
                  p: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  minWidth: '60px',
                  height: '60px'
                }}>
                  <Home sx={{ color: '#fff', fontSize: '2rem' }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" fontWeight={600} gutterBottom>
                    🏠 Sell Your Home Fast (Ohio Sellers Only)
                  </Typography>
                  <Typography variant="body1" color="text.secondary" paragraph>
                    Need to sell your property quickly? We buy homes in as-is condition, directly from sellers — <strong>no agents, no fees, no waiting.</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    → Get a fair cash offer within 72 hours.
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    → Licensed, insured, and trusted by 250+ homeowners.
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            {/* Investor Matchmaking */}
            <Paper elevation={2} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 2 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="flex-start">
                <Box sx={{ 
                  background: 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)', 
                  borderRadius: '50%', 
                  p: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  minWidth: '60px',
                  height: '60px'
                }}>
                  <Handshake sx={{ color: '#fff', fontSize: '2rem' }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" fontWeight={600} gutterBottom>
                    🤝 Investor Matchmaking & Deal Facilitation (Optional)
                  </Typography>
                  <Typography variant="body1" color="text.secondary" paragraph>
                    We match vetted investors with suitable deals based on budget, strategy, and risk level.
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    → Looking to build your portfolio? We'll help you find the right fit.
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    → Need help running numbers or estimating rehab? We've got you covered.
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Stack>

          <Divider sx={{ my: 6 }} />

          {/* Call to Action */}
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h5" fontWeight={600} gutterBottom>
              Want to learn more or get access to our latest deals?
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mt: 3 }}>
              <Button 
                variant="contained" 
                size="large"
                onClick={handleJoinInvestorList}
                sx={{ 
                  background: 'linear-gradient(90deg, #B68A37 0%, #F5DC9A 25%, #C9A14E 50%, #F5DC9A 75%, #B68A37 100%)', 
                  '&:hover': { filter: 'brightness(1.06)' },
                  px: 4,
                  py: 1.5
                }}
              >
                Join our Investor List
              </Button>
              <Button 
                variant="outlined" 
                size="large"
                onClick={handleRequestCashOffer}
                sx={{ 
                  borderColor: '#B68A37', 
                  color: '#B68A37',
                  '&:hover': { 
                    borderColor: '#a17d00', 
                    bgcolor: 'rgba(196, 154, 0, 0.04)' 
                  },
                  px: 4,
                  py: 1.5
                }}
              >
                Request a Cash Offer
              </Button>
            </Stack>
          </Box>
        </Box>
      </Container>
    </>
  );
};

export default OurServices; 