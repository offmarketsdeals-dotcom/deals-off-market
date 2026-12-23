import { Box, Typography } from '@mui/material';
import { Star } from 'lucide-react';
import { C, Wrap, SectionHead, titleSx } from './homeUi';

const testimonials = [
  {
    name: 'Mike R.',
    role: 'Investor • Cleveland, OH',
    text: "Honestly didn't expect much at first, but I ended up finding a duplex here that made sense numbers-wise. Way better than wasting hours refreshing Zillow all day.",
  },
  {
    name: 'Chris T.',
    role: 'Wholesaler • Toledo, OH',
    text: 'Posted a property on Friday night and had several real buyers reach out over the weekend. Most platforms are full of people talking — here the buyers actually move.',
  },
  {
    name: 'Daniel K.',
    role: 'Cash Buyer • Akron, OH',
    text: 'The Buy Box thing is actually useful. I stopped getting spam deals that make no sense and started receiving properties that fit what I buy.',
  },
];

const ClientTestimonialSection = () => (
  <Box component="section" sx={{ bgcolor: C.dark, py: { xs: 5, md: 8 } }}>
    <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <SectionHead
        dark
        center
        eyebrow="What Our Investors Say"
        title="Closed deals. Real investors."
        text="Stories from buyers and sellers who closed real off-market deals through our network."
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
        {testimonials.map((t) => (
          <Box
            key={t.name}
            component="article"
            sx={{ bgcolor: C.darkRaised, border: `1px solid ${C.darkLine}`, borderRadius: '16px', p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 3 }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box aria-label="5 out of 5 stars" sx={{ display: 'flex', gap: 0.5, color: C.goldLight }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={16} fill="currentColor" />
                ))}
              </Box>
              <Typography sx={{ fontSize: '15px', lineHeight: '24px', color: C.onDark }}>“{t.text}”</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ ...titleSx, width: 40, height: 40, borderRadius: '50%', bgcolor: C.dark, border: `1px solid ${C.darkLine}`, color: C.goldLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {t.name[0]}
              </Box>
              <Box>
                <Typography sx={{ ...titleSx, color: C.onDark }}>{t.name}</Typography>
                <Typography sx={{ fontSize: '13px', color: C.onDarkMuted }}>{t.role}</Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Wrap>
  </Box>
);

export default ClientTestimonialSection;
