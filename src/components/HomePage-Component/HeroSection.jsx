import { Box, Typography, Button } from '@mui/material';
import { Building, Tag } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import herovideo from '../../assets/offmarket-video.mp4';
import heroPoster from '../../assets/offmarket-video-poster.jpg';
import HeroSearchForm from './HeroSearchForm';
import { C, Wrap, GoldButton, goldButtonSx, goldGradient, headFont, eyebrowSx } from './homeUi';

const HeroSection = () => (
  <Box component="section" sx={{ position: 'relative', bgcolor: C.dark, overflow: 'hidden' }}>
    <Box
      component="video"
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      src={herovideo}
      poster={heroPoster}
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }}
    />
    <Wrap sx={{ position: 'relative', py: { xs: 6, md: 8 }, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 3 }}>
      <Typography sx={{ ...eyebrowSx, color: C.goldLight, px: 2, py: 0.5, borderRadius: '9999px', border: `1px solid ${C.darkLine}`, bgcolor: C.darkRaised }}>
        Cleveland&apos;s Premier Off-Market Network
      </Typography>

      <Typography
        component="h1"
        sx={{
          fontFamily: headFont,
          fontWeight: 700,
          fontSize: { xs: '32px', sm: '42px', md: '56px' },
          lineHeight: 1.18,
          letterSpacing: { xs: '-0.5px', md: '-1px' },
          color: C.onDark,
          maxWidth: 896,
          textWrap: 'balance',
        }}
      >
        Buy &amp; Sell{' '}
        <Box component="span" sx={{ whiteSpace: 'nowrap', background: goldGradient, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
          Off-Market Deals
        </Box>{' '}
        All in One Place
      </Typography>

      <Typography sx={{ fontSize: { xs: '16px', md: '18px' }, lineHeight: '28px', color: C.onDark, maxWidth: 672 }}>
        Discover off-market real estate deals before they hit the MLS.
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
        <GoldButton to="/search" arrow={false} icon={<Building size={18} />} sx={{ px: 4, py: 1.75 }}>
          Buy Deals
        </GoldButton>
        <Button
          component={RouterLink}
          to="/user/post-property"
          sx={{
            ...goldButtonSx,
            px: 4,
            py: 1.75,
            background: C.darkRaised,
            color: C.onDark,
            border: `1px solid ${C.darkLine}`,
            '&:hover': { background: C.darkRaised, borderColor: C.goldLight },
          }}
        >
          <Box sx={{ display: 'flex', color: C.goldLight }}>
            <Tag size={18} />
          </Box>
          Sell a Deal
        </Button>
      </Box>

      <Box sx={{ width: '100%', maxWidth: 1024, mt: 2 }}>
        <HeroSearchForm />
      </Box>
    </Wrap>
  </Box>
);

export default HeroSection;
