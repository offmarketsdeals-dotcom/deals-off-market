import React from 'react';
import { Box, Container, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../api/api_service';
import { residenceTypes as staticResidenceTypes } from '../../data/data';
import ResidenceTypeCard from './ResidenceTypeCard';
import SectionHeader from './SectionHeader';

const PAGE_BG = '#F7F3E9';

const getSvgPathForType = (name) => {
  const found = staticResidenceTypes.find((type) => type.title === name);
  return found ? found.svgPath : '';
};

const ResidenceTypesSection = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['residence-types'],
    queryFn: () => ApiService.getAllResidenceTypes(),
  });
  const residenceTypes = data?.data || [];

  const handleTypeClick = (typeId) => {
    if (typeId) {
      navigate(`/search?propertyType=${typeId}&page=1&limit=10`);
    }
  };

  return (
    <Box sx={{ py: { xs: 6, md: 9 }, bgcolor: PAGE_BG }}>
      <Container maxWidth="lg">
        <SectionHeader
          eyebrow="Find Your Type"
          title="Explore by Property Type"
          subtitle="From single-family rentals to multi-unit deals — narrow down to what fits your strategy."
          align="left"
        />

        {isLoading ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 3,
            }}
          >
            {[...Array(8)].map((_, idx) => (
              <Skeleton
                key={idx}
                variant="rectangular"
                height={180}
                sx={{ borderRadius: '16px', bgcolor: 'rgba(182, 138, 55, 0.08)' }}
              />
            ))}
          </Box>
        ) : isError ? (
          <Typography color="error">
            {error?.message || 'Failed to load residence types.'}
          </Typography>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 3,
            }}
          >
            {residenceTypes.map((type) => (
              <ResidenceTypeCard
                key={type._id}
                title={type.name}
                description={`${type.count} ${type.count === 1 ? 'Property' : 'Properties'}`}
                svgPath={getSvgPathForType(type.name)}
                onClick={() => handleTypeClick(type._id)}
              />
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default ResidenceTypesSection;
