import { Box, Typography } from '@mui/material';
import herovideo from '../../assets/offmarket-video.mp4'; // Import the background video
import HeroSearchForm from './HeroSearchForm'; // Import the HeroSearchForm component

const HeroSection = () => {
  return (
    <Box sx={{
      position: 'relative',
      minHeight: { xs: '500px', sm: '600px', md: '700px', lg: '100vh' },
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      overflow: 'visible'
    }}>
      {/* Background Video */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        overflow: 'hidden',
      }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          <source src={herovideo} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </Box>

      {/* Background Overlay with opacity */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        zIndex: 1,
      }} />

      {/* Hero section content */}
      <Box sx={{ 
        position: 'relative', 
        zIndex: 2, 
        width: '100%',
        display: "flex",
        alignItems: "center",
        flexDirection: "column",
        mt: "15%",
        pb: 4
      }}>
        <Typography
          variant="h1"
          component="h1"
          gutterBottom
          sx={{
            fontWeight: 700,
            width: '85%',
            px: 2,
            textAlign: "center",
            mb: { lg: 8, xl: 15 },
            fontSize: { xs: '1.5rem', md: '2rem', lg: '2.5rem', xl: '4rem' }
          }}
        >
          Discover Real Estate Investment Deals
          Before They Hit the Market
        </Typography>

        {/* <Typography 
          variant="body2" 
          component="p" 
          sx={{ 
            mt: 2, 
            px: 2, 
            fontSize: { xs: '0.65rem', md: '1rem', lg: '1rem', xl: '1.3rem' },
            mb: 4
          }}
        >
          Access Exclusive Ohio Properties Under Market Value
        </Typography> */}

      </Box>
       {/* Hero Search Form */}
       <HeroSearchForm />
    </Box>
  );
};

export default HeroSection; 