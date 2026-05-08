import React from 'react';
import { Box, Container } from '@mui/material';
import TestimonialCard from './TestimonialCard';
import SectionHeader from './SectionHeader';

const PAGE_BG = '#F7F3E9';

const testimonials = [
  {
    id: 1,
    image:
      'https://images.unsplash.com/photo-1599566150163-29194dcd7c0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'Michael Rodriguez',
    text: 'Found my dream investment through DealsOffMarket — skipped the bidding wars and got a property under market. The team made the whole process effortless.',
  },
  {
    id: 2,
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'Sarah Chen',
    text: 'I was struggling to find good deals in this market. DealsOffMarket connected me with motivated sellers — three properties closed this year. Their insights are invaluable.',
  },
  {
    id: 3,
    image:
      'https://images.unsplash.com/photo-1542909168-82c3e7fd42da?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    name: 'David Thompson',
    text: 'Sold my house in 2 weeks through DealsOffMarket. No open houses, no repairs, fair price. A real game-changer for both sides of the market.',
  },
];

const ClientTestimonialSection = () => {
  return (
    <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: PAGE_BG }}>
      <Container maxWidth="lg">
        <SectionHeader
          eyebrow="What Our Clients Say"
          title="Trusted by Investors Like You"
          subtitle="Real stories from buyers and sellers who closed real deals through OffMarket."
        />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 2.5, md: 3 },
            alignItems: 'stretch',
          }}
        >
          {testimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default ClientTestimonialSection;
