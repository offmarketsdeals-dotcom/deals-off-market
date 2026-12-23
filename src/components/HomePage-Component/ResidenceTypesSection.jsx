import { Box, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { House, Building, Building2, Construction, Hotel, Store, Trees, Warehouse } from 'lucide-react';
import ApiService from '../../api/api_service';
import { C, Wrap, SectionHead, titleSx } from './homeUi';

// First match wins, so "Multi Family" is checked before the generic fallbacks.
const ICONS = [
  [/single/i, House],
  [/multi/i, Building],
  [/duplex|triplex/i, Warehouse],
  [/fix|flip/i, Construction],
  [/town/i, Hotel],
  [/commercial|retail|office/i, Store],
  [/land|lot/i, Trees],
  [/apartment|condo/i, Building2],
];
const iconFor = (name) => ICONS.find(([re]) => re.test(name || ''))?.[1] || House;

const gridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
  gap: 2,
};

const ResidenceTypesSection = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['residence-types'],
    queryFn: () => ApiService.getAllResidenceTypes(),
  });
  const types = data?.data || [];

  return (
    <Box component="section" sx={{ bgcolor: C.surface, pb: { xs: 5, md: 8 } }}>
      <Wrap sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <SectionHead
          eyebrow="Find Your Type"
          title="Explore by Property Type"
          text="From single-family rentals to multi-unit deals — narrow down to what fits your strategy."
        />
        {isLoading ? (
          <Box sx={gridSx}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rectangular" height={136} sx={{ borderRadius: '16px' }} />
            ))}
          </Box>
        ) : isError ? (
          <Typography color="error">{error?.message || 'Failed to load property types.'}</Typography>
        ) : (
          <Box sx={gridSx}>
            {types.map((type) => {
              const Icon = iconFor(type.name);
              return (
                <Box
                  key={type._id}
                  component={RouterLink}
                  to={`/search?propertyType=${type._id}&page=1&limit=10`}
                  sx={{
                    bgcolor: C.surface,
                    border: `1px solid ${C.line}`,
                    borderRadius: '16px',
                    p: { xs: 2, md: 3 },
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    textDecoration: 'none',
                    transition: 'border-color 0.15s ease',
                    '&:hover': { borderColor: C.gold },
                  }}
                >
                  <Box sx={{ color: C.goldText, display: 'flex' }}>
                    <Icon size={24} />
                  </Box>
                  <Typography component="h3" sx={{ ...titleSx, color: C.ink }}>{type.name}</Typography>
                  <Typography sx={{ fontSize: '13px', color: C.inkMuted }}>
                    {type.count} active {type.count === 1 ? 'deal' : 'deals'}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Wrap>
    </Box>
  );
};

export default ResidenceTypesSection;
