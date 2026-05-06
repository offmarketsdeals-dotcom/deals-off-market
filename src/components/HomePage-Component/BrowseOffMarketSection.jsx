import { Box, Container, Typography } from '@mui/material';
import OffMarketCard from './OffMarketCard';
import home1Icon from '../../assets/SVG/home1.svg';
import home2Icon from '../../assets/SVG/home2.svg';

const BrowseOffMarketSection = () => {
  return (
    <Box sx={{ py: 4, bgcolor: '#fff' }}>
      <Container maxWidth={false} sx={{ maxWidth: { xs: '100%', sm: '600px', md: '900px', lg: '1200px', xl: '1600px' } }}>
      <Box sx={{ textAlign: 'left', mb: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700, mb: 2 }}>
          Browse Off-Market Properties
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 600 }}>
          Whether you're buying or selling — we're here to guide you every step of the way.
          </Typography>
        </Box>

        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'center', 
          gap: { xs: 2, md: 4 },
          alignItems: 'center'
        }}>
          <OffMarketCard
            iconSrc={home1Icon}
            title="Buy a property"
            description="Find your perfect home or investment with expert guidance."
            buttonText="Find a home"
          />
          <OffMarketCard
            iconSrc={home2Icon}
            title="Sell a property"
            description="Get the best value for your property with expert support."
            buttonText="Place an Ad"
          />
        </Box>
      </Container>
    </Box>
  );
};

export default BrowseOffMarketSection; 