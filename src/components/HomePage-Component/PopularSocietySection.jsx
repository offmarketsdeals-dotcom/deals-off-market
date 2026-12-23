import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { C, Wrap, SectionHead, DealGrid, specs } from './homeUi';

const PopularSocietySection = () => {
  const query = useQuery({
    queryKey: ['recent-popular-properties'],
    queryFn: () => ApiService.getRecentPopularProperties(),
  });
  const { data: typeData } = useQuery({
    queryKey: ['residence-types'],
    queryFn: () => ApiService.getAllResidenceTypes(),
  });
  const typeName = (id) => (typeData?.data || []).find((t) => t._id === (id?._id || id))?.name;

  return (
    <Box id="recently-added" component="section" sx={{ bgcolor: C.dark, py: { xs: 5, md: 8 } }}>
      <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <SectionHead
          dark
          eyebrow="Just Hit The Network"
          title="Recently Added Deals Near You"
          text="Fresh off-market properties added by sellers in the last few days — first to claim wins."
        />
        <DealGrid
          dark
          query={query}
          label={(p) => ['Off-Market', typeName(p.propertyType)].filter(Boolean).join(' • ')}
          detail={specs}
        />
      </Wrap>
    </Box>
  );
};

export default PopularSocietySection;
