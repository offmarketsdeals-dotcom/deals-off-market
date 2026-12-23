import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { C, Wrap, SectionHead, DealGrid, specs } from './homeUi';

const LuxuryHomeSection = () => {
  const query = useQuery({
    queryKey: ['most-watchlisted-properties'],
    queryFn: () => ApiService.getMostWatchlistedProperties(),
  });

  return (
    <Box component="section" sx={{ bgcolor: C.band, py: { xs: 5, md: 8 } }}>
      <Wrap>
        <Box sx={{ bgcolor: C.surface, border: `1px solid ${C.line}`, borderRadius: { xs: '20px', md: '24px' }, p: { xs: 2, md: 4 }, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <SectionHead
            eyebrow="Buyer Favorites"
            title="Most Saved Deals This Week"
            text="Properties our buyers keep coming back to. If they're saving it, you should look."
          />
          <DealGrid
            outlined
            imageHeight={160}
            query={query}
            label={(p) => `Saved ${p.watchlistCount} ${p.watchlistCount === 1 ? 'Time' : 'Times'}`}
            detail={specs}
          />
        </Box>
      </Wrap>
    </Box>
  );
};

export default LuxuryHomeSection;
