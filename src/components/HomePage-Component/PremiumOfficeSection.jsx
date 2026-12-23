import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { C, Wrap, SectionHead, DealGrid, specs } from './homeUi';

const PremiumOfficeSection = () => {
  const query = useQuery({
    queryKey: ['most-viewed-properties'],
    queryFn: () => ApiService.getMostViewedProperties(),
  });

  return (
    <Box component="section" sx={{ bgcolor: C.dark, py: { xs: 5, md: 8 } }}>
      <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <SectionHead
          dark
          eyebrow="Where Buyers Are Looking"
          title="Most Viewed Deals in Your Area"
          text="The properties getting the most buyer attention right now — high demand, fast movers."
        />
        <DealGrid dark query={query} label={() => 'High Demand'} detail={specs} />
      </Wrap>
    </Box>
  );
};

export default PremiumOfficeSection;
