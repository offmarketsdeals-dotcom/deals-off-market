import { Box, Typography } from '@mui/material';
import { House, Megaphone } from 'lucide-react';
import { C, Wrap, SectionHead, GoldButton, h3Sx, titleSx, eyebrowSx } from './homeUi';

const paths = [
  { icon: House, title: 'Buy a property', text: 'Find your perfect investment with DealsOffMarket.', cta: 'Find a Home', to: '/search' },
  { icon: Megaphone, title: 'Sell a property', text: 'Reach thousands of active cash buyers instantly.', cta: 'Place an Ad', to: '/user/post-property' },
];

const BrowseOffMarketSection = () => (
  <Box id="got-a-deal" component="section" sx={{ bgcolor: C.surface, py: { xs: 5, md: 8 } }}>
    <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <SectionHead
        eyebrow="Pick Your Side"
        title="Browse Off-Market Properties"
        text="Buying or selling — pick the path that's right for you."
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {paths.map(({ icon: Icon, title, text, cta, to }) => (
          <Box
            key={title}
            sx={{
              border: `1px solid ${C.line}`,
              borderRadius: '24px',
              p: { xs: 2.5, md: 3 },
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: '16px', bgcolor: C.goldSubtle, color: C.goldText, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={24} />
              </Box>
              <Box>
                <Typography component="h3" sx={{ ...titleSx, color: C.ink }}>{title}</Typography>
                <Typography sx={{ fontSize: '13px', lineHeight: '20px', color: C.inkMuted }}>{text}</Typography>
              </Box>
            </Box>
            <GoldButton to={to} sx={{ py: 1 }}>{cta}</GoldButton>
          </Box>
        ))}
      </Box>

      <Box sx={{ bgcolor: C.dark, borderRadius: '24px', p: { xs: 2.5, md: 4 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: { md: 'center' }, justifyContent: 'space-between', gap: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography sx={{ ...eyebrowSx, color: C.goldLight }}>Got a Deal?</Typography>
          <Typography component="h3" sx={{ ...h3Sx, color: C.onDark }}>Reach Thousands of Active Investors in Minutes</Typography>
          <Typography sx={{ fontSize: '15px', color: C.onDarkMuted }}>List your off-market deal and start getting real buyer attention fast.</Typography>
        </Box>
        <GoldButton to="/user/post-property" sx={{ px: 4 }}>Submit Your Deal</GoldButton>
      </Box>
    </Wrap>
  </Box>
);

export default BrowseOffMarketSection;
