import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Chip, Rating, CircularProgress } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import StarIcon from '@mui/icons-material/Star';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../../api/api_service';

const NearbyPlaces = ({ propertyId }) => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['nearby-places', propertyId],
    queryFn: () => ApiService.getNearbyPlaces(propertyId),
    enabled: !!propertyId,
    retry: false,
  });

  const nearbyPlaces = data?.data || {};

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <Typography color="error" variant="body2">
          {error?.message || 'Failed to load nearby places.'}
        </Typography>
      </Box>
    );
  }

  if (!nearbyPlaces || Object.keys(nearbyPlaces).length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary" variant="body2">
          No nearby places found.
        </Typography>
      </Box>
    );
  }

  const formatDistance = (distance) => {
    // Convert meters to miles (1 mile = 1609.344 meters)
    const miles = distance / 1609.344;
    return `${miles.toFixed(1)} mi`; // Always display in miles
  };

  const categoryColors = {
    'Active & Recreation': '#4CAF50',
    'Arts & Entertainment': '#9C27B0',
    'Education': '#2196F3',
    'Financial Services': '#FF9800',
    'Food & Dining': '#F44336',
    'Healthcare': '#00BCD4',
    'Real Estate': '#795548',
    'Religious Organizations': '#607D8B',
  };

  return (
    <Box>
      <Typography fontSize={20} fontWeight={700} sx={{ mb: 0.5, color: '#6C6C6C' }}>
        Nearby Places
      </Typography>
      <Typography fontSize={14} color="#979797" sx={{ mb: 3 }}>
        Places of interest near this property
      </Typography>
      
      <Grid container spacing={3}>
        {Object.entries(nearbyPlaces).map(([category, places]) => (
          <Grid item xs={12} md={6} key={category}>
            <Card sx={{ 
              height: '100%', 
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              borderRadius: 2,
              '&:hover': {
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
                transition: 'all 0.3s ease'
              }
            }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Chip
                    label={category}
                    sx={{
                      backgroundColor: categoryColors[category] || '#666',
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '12px'
                    }}
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    ({places.length} places)
                  </Typography>
                </Box>
                
                <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
                  {places.map((place, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        p: 1.5,
                        mb: 1,
                        borderRadius: 1,
                        backgroundColor: '#f8f9fa',
                        border: '1px solid #e9ecef'
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: '#333',
                            mb: 0.5,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {place.name}
                        </Typography>
                        
                        {/* No distance for visitors: it would give the exact point away. */}
                        {Number.isFinite(place.distance) && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <LocationOnIcon sx={{ fontSize: 14, color: '#da9500' }} />
                            <Typography variant="caption" color="text.secondary">
                              {formatDistance(place.distance)}
                            </Typography>
                          </Box>
                        )}
                        
                        {place.rating > 0 && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Rating
                              value={place.rating}
                              readOnly
                              size="small"
                              sx={{ '& .MuiRating-iconFilled': { color: '#da9500' } }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              ({place.reviewCount} reviews)
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default NearbyPlaces; 