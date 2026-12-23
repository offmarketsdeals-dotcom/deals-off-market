import { Box, Typography } from '@mui/material';
import { Users, MessagesSquare, Handshake } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { C, Wrap, SectionHead, h2Sx, eyebrowSx } from './homeUi';

const format = (n) => (n === undefined || n === null ? '—' : Number(n).toLocaleString());

const SellerSocialProof = () => {
  const { data } = useQuery({
    queryKey: ['home-stats'],
    queryFn: () => ApiService.getHomeStats(),
    staleTime: 5 * 60 * 1000,
  });
  const stats = data?.data || {};

  const items = [
    { icon: Users, value: stats.buyers, label: 'Active Buyers' },
    { icon: MessagesSquare, value: stats.inquiriesPerMonth, label: 'Inquiries / Month' },
    { icon: Handshake, value: stats.dealsClosed, label: 'Deals Closed' },
  ];

  return (
    <Box component="section" sx={{ bgcolor: C.surface, pb: { xs: 5, md: 8 } }}>
      <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <SectionHead
          center
          eyebrow="Selling? Here's Your Audience"
          title="Your deal will be seen by:"
          text="A growing network of active investors actively looking for properties like yours."
        />
        <Box sx={{ bgcolor: C.band, border: `1px solid ${C.line}`, borderRadius: '24px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {items.map(({ icon: Icon, value, label }, i) => (
            <Box
              key={label}
              sx={{
                px: { xs: 1, md: 4 },
                py: { xs: 2.5, md: 4 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: 1,
                borderLeft: i ? `1px solid ${C.line}` : 'none',
              }}
            >
              <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: C.goldSubtle, color: C.goldText, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={24} />
              </Box>
              <Typography sx={{ ...h2Sx, color: C.ink }}>{format(value)}</Typography>
              <Typography sx={{ ...eyebrowSx, fontSize: { xs: '10px', md: '12px' }, color: C.inkMuted }}>{label}</Typography>
            </Box>
          ))}
        </Box>
      </Wrap>
    </Box>
  );
};

export default SellerSocialProof;
