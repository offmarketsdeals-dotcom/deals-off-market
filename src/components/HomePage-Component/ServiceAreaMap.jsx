import { Box, Typography } from '@mui/material';
import { MapPin } from 'lucide-react';
import { C, Wrap, SectionHead, GoldButton, titleSx, eyebrowSx } from './homeUi';

// Cleveland-area Google Maps embed — zoom level 11 covers Cleveland metro
const MAP_SRC =
  'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d101107.99012842544!2d-81.8186899!3d41.4823209!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus';

const ServiceAreaMap = () => (
  <Box component="section" sx={{ bgcolor: C.surface, pb: { xs: 5, md: 8 } }}>
    <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <SectionHead
        center
        eyebrow="Where We Operate"
        title="Deals Across the United States"
        text="Connecting investors with off-market deals across U.S. markets."
      />
      <Box sx={{ bgcolor: C.dark, border: `1px solid ${C.darkLine}`, borderRadius: '24px', overflow: 'hidden' }}>
        <Box
          component="iframe"
          src={MAP_SRC}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen=""
          title="Deals Off Market service area"
          sx={{ width: '100%', height: { xs: 288, md: 384 }, border: 0, display: 'block' }}
        />
        <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: C.darkRaised, borderTop: `1px solid ${C.darkLine}`, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: '50%', bgcolor: C.dark, border: `1px solid ${C.darkLine}`, color: C.goldLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={20} />
            </Box>
            <Box>
              <Typography sx={{ ...eyebrowSx, color: C.goldLight }}>Primary Market</Typography>
              <Typography sx={{ ...titleSx, color: C.onDark }}>Cleveland, Ohio &amp; surrounding metro</Typography>
            </Box>
          </Box>
          <GoldButton to="/search" sx={{ py: 1 }}>Browse Deals in This Area</GoldButton>
        </Box>
      </Box>
    </Wrap>
  </Box>
);

export default ServiceAreaMap;
