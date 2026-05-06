import { Box, Typography, Button } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';

const OffMarketCard = ({ iconSrc, title, description, buttonText }) => {
  const navigate = useNavigate();

  const handleButtonClick = () => {
    if (buttonText === 'Find a home') {
      navigate('/search');
    } else if (buttonText === 'Place an Ad') {
      navigate('/user/post-property');
    }
  };

  return (
    <Box sx={{
      width: { xs: '100%', md: '50%' },
      height: { xs: 'auto', md: 150 },
      bgcolor: '#fff',
      boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
      borderRadius: 2,
      p: 2,
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      alignItems: 'center',
      gap: 2,
    }}>
      <Box sx={{ 
        width: { xs: 60, md: 80 }, 
        height: { xs: 60, md: 80 }, 
        flexShrink: 0 
      }}>
         <Box component="img" src={iconSrc} sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </Box>

      <Box sx={{ 
        flexGrow: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center',
        textAlign: { xs: 'center', md: 'left' }
      }}>
        <Typography variant="h6" component="h3" sx={{ 
          fontWeight: 600, 
          fontSize: { xs: '1rem', md: '1.1rem' },
          mb: 1 
        }}>
          {title}
        </Typography>

        <Typography color="text.secondary" sx={{
          fontSize: { xs: '0.75rem', md: '0.875rem' }
        }}>
          {description}
        </Typography>
      </Box>

      <Button 
        variant="contained" 
        endIcon={<ArrowForwardIcon />} 
        onClick={handleButtonClick}
        sx={{
          bgcolor: '#C49A00',
          color: '#fff',
          borderRadius: 1,
          fontSize: { xs: '0.75rem', md: '0.8rem' },
          fontWeight: 600,
          py: 1,
          px: 2,
          '&:hover': { bgcolor: '#a17d00' },
          flexShrink: 0,
          width: { xs: '90%', md: 'auto' }
        }}
      >
        {buttonText}
      </Button>
    </Box>
  );
};

export default OffMarketCard; 