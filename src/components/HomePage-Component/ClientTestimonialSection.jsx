import { Box, Container, Typography } from '@mui/material';
import TestimonialCard from './TestimonialCard';
import { testimonials } from '../../data/data';

const ClientTestimonialSection = () => {
  // Real client testimonials for off-market real estate deals
  const testimonials = [
    { 
      id: 1, 
      image: 'https://images.unsplash.com/photo-1599566150163-29194dcd7c0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80', 
      name: 'Michael Rodriguez', 
      text: 'Found my dream home through DealsOffMarket! The off-market approach saved me from bidding wars and I got a great property below market value. The team was professional and made the entire process smooth.' 
    },
    { 
      id: 2, 
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80', 
      name: 'Sarah Chen', 
      text: 'As an investor, I was struggling to find good deals in this competitive market. DealsOffMarket connected me with motivated sellers and helped me acquire three properties this year. Their market insights are invaluable.' 
    },
    { 
      id: 3, 
      image: 'https://images.unsplash.com/photo-1542909168-82c3e7fd42da?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80', 
      name: 'David Thompson', 
      text: 'Sold my house in just 2 weeks through DealsOffMarket! No open houses, no repairs needed, and I got a fair price. The platform is a game-changer for both buyers and sellers in today\'s market.' 
    },
  ];

  return (
    <Box sx={{ py: 4, bgcolor: '#fff' }}>
      <Container maxWidth={false} sx={{ maxWidth: { xs: '100%', sm: '600px', md: '900px', lg: '1200px', xl: '1600px' } }}>
      <Box sx={{ textAlign: 'left', mb: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700, mb: 2 }}>
          Client Testimonials
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 600 }}>
          Trusted by Happy Homeowners and Investors          </Typography>
        </Box>

        <Box sx={{ 
          display: 'flex', 
          justifyContent: { xs: 'center', md: 'flex-start' }, 
          gap: { xs: 3, md: 2 }, 
          flexWrap: 'wrap',
          flexDirection: { xs: 'column', md: 'row' }
        }}>
          {testimonials.map(testimonial => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default ClientTestimonialSection; 