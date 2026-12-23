import { Box, Typography } from '@mui/material';
import { Mail } from 'lucide-react';
import { C, GoldButton, h3Sx, eyebrowSx } from './homeUi';

const ExpertCard = () => (
  <Box sx={{ width: '100%', bgcolor: C.dark, borderRadius: '24px', p: { xs: 2.5, md: 4 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { md: 'center' }, justifyContent: 'space-between', gap: 3 }}>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      <Typography sx={{ ...eyebrowSx, color: C.goldLight }}>One-On-One Help</Typography>
      <Typography component="h3" sx={{ ...h3Sx, color: C.onDark }}>Need Help? Talk to an Expert.</Typography>
      <Typography sx={{ fontSize: '15px', color: C.onDarkMuted }}>
        Connect with a specialist for tailored deal sourcing, evaluation, and close-out support.
      </Typography>
    </Box>
    <GoldButton href="mailto:sales@dealsoffmarket.com" arrow={false} icon={<Mail size={16} />} sx={{ px: 4 }}>
      Email Us
    </GoldButton>
  </Box>
);

export default ExpertCard;
