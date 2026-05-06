import { Box, Typography, Avatar } from '@mui/material';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';

const TestimonialCard = ({ testimonial }) => {
  return (
    <Box sx={{
      width: { xs: '100%', sm: '80%', md: '32%' },
      bgcolor: '#fff',
      boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
      borderRadius: 2,
      p: { xs: 2, md: 3 },
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      mx: { xs: 'auto', md: 0 }
    }}>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        mb: { xs: 2, md: 3 },
        mt: { xs: 0.5, md: 1 } 
      }}>
        <Avatar 
          src={testimonial.image} 
          alt={testimonial.name} 
          sx={{ 
            width: { xs: 35, md: 40 }, 
            height: { xs: 35, md: 40 }, 
            mr: 1 
          }} 
        />
        <Typography 
          variant="subtitle2" 
          fontWeight="bold"
          sx={{ fontSize: { xs: '0.875rem', md: '1rem' } }}
        >
          {testimonial.name}
        </Typography>
      </Box>
      <Box sx={{ 
        position: 'absolute', 
        top: { xs: 5, md: 10 }, 
        right: { xs: 5, md: 10 }, 
        color: 'grey.300' 
      }}>
        <FormatQuoteIcon sx={{ fontSize: { xs: 30, md: 40 } }} />
      </Box>
      
      <Typography 
        color="text.secondary" 
        sx={{ 
          mb: { xs: 2, md: 3 }, 
          fontStyle: 'italic',
          fontSize: { xs: '0.75rem', md: '0.875rem' }
        }}
      >
        "{testimonial.text}"
      </Typography>
    </Box>
  );
};

export default TestimonialCard; 