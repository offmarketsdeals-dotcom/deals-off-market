import { Box, Typography, Stack, Button, Container } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PhoneIcon from '@mui/icons-material/Phone';
import ExpertBg from '../../assets/Expert.png'; // Skyline image

const ExpertCard = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: {xs:2,sm:8} }}>
      <Box
        sx={{
          bgcolor: '#f9f9f9',
          borderRadius: '12px',
          backgroundColor:"secondary.main",
          // overflow: 'hidden', // Removed to allow image to extend outside
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' }, // Arrange items in a row on medium and up
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 2, md: 4 },
          py: { xs: 3, md: 2 },
          mt:15,
          position: 'relative',
          height:{xs:"200px",sm:"150px"} // Keep card height fixed
        }}
      >
        {/* Left: Text Content */}
        <Box sx={{ zIndex: 2, maxWidth: { xs: '100%', md: '30%' }, textAlign: { xs: 'center', md: 'left' }, flexShrink: 0 }}>
          <Typography
            variant="h6"
            component="h3"
            gutterBottom
            sx={{ fontWeight: 600, color: '#333' }}
          >
            Need Help? Talk To Our Expert.
          </Typography>
          <Typography sx={{fontSize:12}} color="text.secondary">
            Connect with a specialist for tailored solutions.
          </Typography>
        </Box>

        {/* Center: Skyline Image - Absolute positioned, centered horizontally, bottom aligned, larger height */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0, // Align bottom of image container with bottom of card
            left: '50%', // Center horizontally
            transform: 'translateX(-50%)', // Adjust for centering
            width: '100%', // Image container takes full width of card
            height: '230px', // Set a height significantly larger than the card
            backgroundImage: `url(${ExpertBg})`,
            backgroundSize: 'contain', // Ensure image fits within container without cropping
            backgroundPosition: 'center bottom', // Position image from the bottom center
            backgroundRepeat: 'no-repeat',
            opacity: 0.9,
            zIndex: 1,
            pointerEvents: 'none', // Allow clicks to pass through
          }}
        />

        {/* Right: Buttons */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            zIndex: 2,
            flexShrink: 0,
            mt: { xs: 2, md: 0 },
          }}
        >
          <Button
            component="a"
            href="mailto:sales@dealsoffmarket.com"
            endIcon={<ArrowForwardIcon />}
            sx={{
              borderColor: '#C49A00',
              color: '#C49A00',
              borderRadius: '8px',
              fontSize: '0.85rem',
              backgroundColor:"#fff",
              fontWeight: 600,
              px: 2.5,
              py: 1,
              minWidth: 120,
              '&:hover': { borderColor: '#a17d00', color: '#a17d00' },
              textDecoration: 'none'
            }}
          >
            Contact Us
          </Button>
          {/* <Button
            variant="contained"
            startIcon={<PhoneIcon />}
            sx={{
              bgcolor: '#C49A00',
              color: '#fff',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              px: 2.5,
              py: 1,
              minWidth: 140,
              '&:hover': { bgcolor: '#a17d00' }
            }}
          >
            920 851 8585
          </Button> */}
        </Stack>
      </Box>
    </Container>
  );
};

export default ExpertCard;
