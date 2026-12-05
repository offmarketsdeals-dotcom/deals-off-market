import React from 'react';
import { Box, Typography, Container } from '@mui/material';
import { Users, MessageCircle, Trophy } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';

const PAGE_BG = '#F7F3E9';
const INK_HEADING = '#161616';
const INK_MUTED = '#7C786E';
const GOLD = '#B68A37';
const GOLD_DEEP = '#7B5A1F';

const goldText =
  'linear-gradient(135deg, #EFD58A 0%, #C9A14E 45%, #8C6920 100%)';

const goldSurface = `linear-gradient(
  90deg,
  #8C6920 0%,
  #EFD58A 25%,
  #B68A37 50%,
  #F2DC92 75%,
  #6B4F1B 100%
)`;

const formatStat = (n) => {
  if (n === undefined || n === null) return '—';
  return Number(n).toLocaleString();
};

const Stat = ({ icon: Icon, value, label }) => (
  <Box
    sx={{
      flex: '1 1 0',
      minWidth: { xs: '100%', sm: 0 },
      px: { xs: 2, sm: 3 },
      py: { xs: 3, sm: 3.5 },
      textAlign: 'center',
      position: 'relative',
      zIndex: 1,
      '&:not(:last-of-type)::after': {
        content: '""',
        position: 'absolute',
        right: 0,
        top: '20%',
        bottom: '20%',
        width: '1px',
        background: 'rgba(26, 20, 8, 0.18)',
        display: { xs: 'none', sm: 'block' },
      },
    }}
  >
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: '50%',
        bgcolor: 'rgba(26, 20, 8, 0.12)',
        border: '1px solid rgba(26, 20, 8, 0.18)',
        color: '#1A1408',
        mb: 1.5,
      }}
    >
      <Icon size={22} strokeWidth={2} />
    </Box>
    <Typography
      sx={{
        fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
        fontWeight: 700,
        fontSize: { xs: '2.2rem', md: '2.8rem' },
        lineHeight: 1,
        color: '#1A1408',
        mb: 0.5,
        textShadow: '0 1px 0 rgba(255, 255, 255, 0.25)',
      }}
    >
      {value}
    </Typography>
    <Typography
      sx={{
        fontSize: '0.78rem',
        fontWeight: 700,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: '#1A1408',
        opacity: 0.8,
      }}
    >
      {label}
    </Typography>
  </Box>
);

const SellerSocialProof = () => {
  const { data } = useQuery({
    queryKey: ['home-stats'],
    queryFn: () => ApiService.getHomeStats(),
    staleTime: 5 * 60 * 1000,
  });

  const stats = data?.data || {};

  return (
    <Box
      sx={{
        position: 'relative',
        background:
          'linear-gradient(180deg, #FAF6E9 0%, #F7F3E9 100%)',
        py: { xs: 6, md: 9 },
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '1px',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(182, 138, 55, 0.35) 50%, transparent 100%)',
        },
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 5 } }}>
          <Typography
            sx={{
              fontSize: { xs: '0.78rem', md: '0.85rem' },
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: GOLD,
              mb: 1.5,
            }}
          >
            Selling? Here's Your Audience
          </Typography>
          <Typography
            sx={{
              fontFamily: '"Sora", "Inter", -apple-system, system-ui, sans-serif',
              fontWeight: 800,
              fontSize: { xs: '2rem', md: '2.6rem' },
              lineHeight: 1.1,
              background: goldText,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              mb: 1.5,
              letterSpacing: '-0.015em',
            }}
          >
            Your deal will be seen by:
          </Typography>
          <Typography
            sx={{
              color: '#262626',
              fontSize: { xs: '0.97rem', md: '1.05rem' },
              fontWeight: 500,
              maxWidth: 620,
              mx: 'auto',
              lineHeight: 1.65,
            }}
          >
            A growing network of active investors actively looking for
            properties like yours.
          </Typography>
        </Box>

        <Box
          sx={{
            position: 'relative',
            borderRadius: '16px',
            background: goldSurface,
            boxShadow:
              '0 22px 50px -16px rgba(140, 100, 30, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 -1px 0 rgba(80, 55, 15, 0.3)',
            overflow: 'hidden',
            '&::after': {
              content: '""',
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 90% 0%, rgba(255, 255, 255, 0.4) 0%, transparent 50%)',
              pointerEvents: 'none',
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              alignItems: 'stretch',
            }}
          >
            <Stat icon={Users} value={formatStat(stats.buyers)} label="Active Buyers" />
            <Stat
              icon={MessageCircle}
              value={formatStat(stats.inquiriesPerMonth)}
              label="Inquiries / Month"
            />
            <Stat icon={Trophy} value={formatStat(stats.dealsClosed)} label="Deals Closed" />
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default SellerSocialProof;
