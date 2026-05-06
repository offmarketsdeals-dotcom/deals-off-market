import { Box, Container, Typography, Grid, Skeleton } from '@mui/material';
import ResidenceTypeCard from './ResidenceTypeCard';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';
import { residenceTypes as staticResidenceTypes } from '../../data/data';
import { useNavigate } from 'react-router-dom';

const getSvgPathForType = (name) => {
  const found = staticResidenceTypes.find(type => type.title === name);
  return found ? found.svgPath : '';
};

const ResidenceTypesSection = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['residence-types'],
    queryFn: () => ApiService.getAllResidenceTypes(),
  });

  const residenceTypes = data?.data || [];

  // Handler for clicking a residence type card
  const handleTypeClick = (typeId) => {
    if (typeId) {
      navigate(`/search?propertyType=${typeId}&page=1&limit=10`);
    }
  };

  return (
    <Box sx={{ pt: 12, pb: 2, bgcolor: 'background.paper' }}>
      <Container maxWidth={false} sx={{ maxWidth: { xs: '100%', sm: '600px', md: '900px', lg: '1200px', xl: '1600px' } }}>
        <Box sx={{ textAlign: 'left', mb: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 700, mb: 2 }}>
            Explore Residence Types
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 600 }}>
            From cozy apartments to spacious villas — discover your ideal living space.
          </Typography>
        </Box>
        {isLoading ? (
          <Grid container spacing={4} justifyContent="center">
            {[...Array(8)].map((_, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx} sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                <Box
                  sx={{ 
                    maxWidth: 280,
                    height: '100%',
                    py: 1,
                    minWidth: 170,
                    borderRadius: 2,
                    bgcolor: 'secondary.main',
                    p: 3,
                  }}
                >
                  <Box sx={{ mb: 3, display: 'flex', justifyContent: 'left' }}>
                    <Skeleton variant="rectangular" width={55} height={55} sx={{ borderRadius: 1 }} />
                  </Box>
                  <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="80%" height={16} />
                </Box>
              </Grid>
            ))}
          </Grid>
        ) : isError ? (
          <Typography color="error">{error?.message || 'Failed to load residence types.'}</Typography>
        ) : (
        <Grid container spacing={4} justifyContent="center">
          {residenceTypes.map((type, index) => (
              <Grid item xs={12} sm={6} md={3} key={type._id} sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
              <ResidenceTypeCard
                  title={type.name}
                  description={`${type.count} Properties`}
                  svgPath={getSvgPathForType(type.name)}
                  onClick={() => handleTypeClick(type._id)}
              />
            </Grid>
          ))}
        </Grid>
        )}
      </Container>
    </Box>
  );
};

export default ResidenceTypesSection; 