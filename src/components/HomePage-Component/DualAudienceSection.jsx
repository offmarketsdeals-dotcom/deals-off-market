import { Box, Typography } from '@mui/material';
import { BadgeCheck, Zap, CircleCheck } from 'lucide-react';
import { C, Wrap, SectionHead, GoldButton, h3Sx, eyebrowSx } from './homeUi';

const cards = [
  {
    dark: false,
    icon: BadgeCheck,
    badge: 'For Buyers',
    title: 'Get exclusive deals before anyone else.',
    text: 'Join the VIP buyer list and get matching off-market properties sent straight to your inbox.',
    bullets: ['Exclusive off-market deals', 'Deals delivered straight to your inbox', 'Early access — before properties go public'],
    cta: 'Join VIP Buyer List',
    to: '/signup',
  },
  {
    dark: true,
    icon: Zap,
    badge: 'For Sellers',
    title: 'Sell faster — straight to motivated buyers.',
    text: 'Skip the agents. Submit your deal and our network of active buyers takes it from there.',
    bullets: ['Get real buyers instantly', 'Receive inquiries within hours', 'Sell faster — no agents, no fees'],
    cta: 'Submit Your Deal',
    to: '/user/post-property',
  },
];

const DualAudienceSection = () => (
  <Box component="section" sx={{ bgcolor: C.surface, py: { xs: 5, md: 8 } }}>
    <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <SectionHead
        center
        eyebrow="One Platform · Two Sides"
        title="Find Deals. Sell Faster. Close More."
        text="Whether you're buying off-market deals or selling them, you're in the right place."
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {cards.map(({ dark, icon: Icon, badge, title, text, bullets, cta, to }) => (
          <Box
            key={badge}
            component="article"
            sx={{
              bgcolor: dark ? C.dark : C.surface,
              border: `1px solid ${dark ? C.darkLine : C.line}`,
              borderRadius: '24px',
              p: { xs: 2.5, md: 4 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 3,
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box
                sx={{
                  alignSelf: 'flex-start',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 2,
                  py: 0.5,
                  borderRadius: '9999px',
                  bgcolor: dark ? C.darkRaised : C.goldSubtle,
                  border: dark ? `1px solid ${C.darkLine}` : '1px solid transparent',
                  color: dark ? C.goldLight : C.goldText,
                }}
              >
                <Icon size={16} />
                <Typography sx={eyebrowSx}>{badge}</Typography>
              </Box>
              <Typography component="h3" sx={{ ...h3Sx, color: dark ? C.onDark : C.ink }}>{title}</Typography>
              <Typography sx={{ fontSize: '15px', lineHeight: '24px', color: dark ? C.onDarkMuted : C.inkMuted }}>{text}</Typography>
              <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, pt: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {bullets.map((b) => (
                  <Box component="li" key={b} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ display: 'flex', color: dark ? C.goldLight : C.goldText }}>
                      <CircleCheck size={20} />
                    </Box>
                    <Typography sx={{ fontSize: '15px', color: dark ? C.onDark : C.ink }}>{b}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
            <GoldButton to={to} sx={{ width: '100%' }}>{cta}</GoldButton>
          </Box>
        ))}
      </Box>
    </Wrap>
  </Box>
);

export default DualAudienceSection;
